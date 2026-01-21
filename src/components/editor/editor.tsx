/* eslint-disable perfectionist/sort-imports */
import 'highlight.js/styles/github.css';

import { alpha } from '@mui/material/styles';
import hljs from 'highlight.js';
import ReactQuill from 'react-quill';

import { useRef, useMemo, useState, useEffect } from 'react';
import { Input, Stack, Button, Popover, TextField, Typography } from '@mui/material';
import { uploadImageApi } from 'src/api/admin';
import { StyledEditor } from './styles';
import Toolbar, { formats, linkButtonRef, imageButtonRef } from './toolbar';

import type { EditorProps } from './types';

// ----------------------------------------------------------------------

export default function Editor({
  id = 'minimal-quill',
  error,
  simple = false,
  helperText,
  sx,
  ...other
}: EditorProps) {
  const quillRef = useRef<ReactQuill>(null);

  // Link modal states
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkValue, setLinkValue] = useState('');
  const [linkModalPosition, setLinkModalPosition] = useState<any>(null);
  const [savedRange, setSavedRange] = useState<any>(null);
  const [pendingLinkFormat, setPendingLinkFormat] = useState<{
    link: string;
    italic: boolean;
    underline: boolean;
  } | null>(null);

  // Image modal states
  const [showImageModal, setShowImageModal] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [imageModalPosition, setImageModalPosition] = useState<any>(null);
  const [uploading, setUploading] = useState(false);

  const modules = useMemo(
    () => ({
      toolbar: {
        container: `#${id}`,

        handlers: {
          link: () => {
            const quill: any = quillRef.current?.getEditor();

            const range = quill?.getSelection();

            if (range) {
              const existingLink = quill?.getFormat(range).link;

              setSavedRange(range);
              setLinkValue(existingLink || '');
              setShowLinkModal(true);

              // Position the popover
              const rect = linkButtonRef.current?.getBoundingClientRect();
              if (rect) {
                setLinkModalPosition({
                  top: rect.bottom + window.scrollY + 8,
                  left: rect.left + window.scrollX,
                });
              }
            }
          },
          image: () => {
            const quill: any = quillRef.current?.getEditor();
            const range = quill?.getSelection();

            if (range) {
              setSavedRange(range);
              setImageUrl('');
              setShowImageModal(true);

              // Position the popover
              const rect = imageButtonRef.current?.getBoundingClientRect();
              if (rect) {
                setImageModalPosition({
                  top: rect.bottom + window.scrollY + 8,
                  left: rect.left + window.scrollX,
                });
              }
            }
          },
        },
      },
      history: {
        delay: 500,
        maxStack: 100,
        userOnly: true,
      },
      syntax: {
        highlight: (text: string) => hljs.highlightAuto(text).value,
      },
      clipboard: {
        matchVisual: false,
      },
    }),
    [id]
  );

  const handleInsertLink = () => {
    const quill = quillRef.current?.getEditor();

    if (!quill || !savedRange) return;

    const { index, length } = savedRange;

    if (length === 0) {
      // Apply formats at the cursor position
      quill.setSelection(index, 0);
      quill.format('link', linkValue);
      quill.format('italic', true);
      quill.format('underline', true);

      // Persist format for next typing
      setPendingLinkFormat({
        link: linkValue,
        italic: true,
        underline: true,
      });
    } else {
      quill.formatText(index, length, {
        link: linkValue,
        italic: true,
        underline: true,
      });

      quill.setSelection(index + length, 0);
      setPendingLinkFormat(null);
    }

    setSavedRange(null);
    setLinkValue('');
    setShowLinkModal(false);
    setLinkModalPosition(null);
  };

  const handleInsertImage = () => {
    const quill = quillRef.current?.getEditor();

    if (!quill || !savedRange || !imageUrl) return;

    const { index } = savedRange;

    // Insert image at the saved position
    quill.setSelection(index, 0);
    quill.insertEmbed(index, 'image', imageUrl);

    // Move cursor after the image
    quill.setSelection(index + 1, 0);

    // Reset states
    setSavedRange(null);
    setImageUrl('');
    setShowImageModal(false);
    setImageModalPosition(null);
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const newFile = Object.assign(file, {
        preview: URL.createObjectURL(file),
      });

      const formData = new FormData();
      formData.append('folderName', 'Editor');
      formData.append('file', newFile);
      const response = await uploadImageApi({ data: formData });

      if (response.status === 200) {
        setImageUrl(response.data.data[0]?.url);
      }
    } catch (err) {
      console.error('Upload failed', err);
    } finally {
      setUploading(false);
    }
  };

  const handleCloseImageModal = () => {
    setShowImageModal(false);
    setImageUrl('');
    setUploading(false);
    setImageModalPosition(null);
  };

  useEffect(() => {
    const quill = quillRef.current?.getEditor();
    if (!quill || !pendingLinkFormat) {
      return undefined;
    }

    const handleTextChange = (delta: any, _oldDelta: any, source: string) => {
      if (source !== 'user') return;

      const inserted = delta.ops?.find((op: any) => typeof op.insert === 'string');

      if (inserted) {
        const range = quill.getSelection();
        if (!range) return;

        const index = range.index - inserted.insert.length;

        // Apply format to just-inserted text
        quill.formatText(index, inserted.insert.length, {
          link: pendingLinkFormat.link,
          italic: true,
          underline: true,
        });

        // Reposition cursor after formatted text
        quill.setSelection(index + inserted.insert.length, 0);
      }
    };

    quill.on('text-change', handleTextChange);

    return () => {
      quill.off('text-change', handleTextChange);
    };
  }, [pendingLinkFormat]);

  return (
    <>
      <StyledEditor
        sx={{
          ...(error && {
            border: (theme) => `solid 1px ${theme.palette.error.main}`,
            '& .ql-editor': {
              bgcolor: (theme) => alpha(theme.palette.error.main, 0.08),
            },
          }),
          ...sx,
        }}
      >
        <Toolbar id={id} simple={simple} />
        <ReactQuill
          ref={quillRef}
          modules={modules}
          formats={formats}
          placeholder="Write something awesome..."
          {...other}
        />
      </StyledEditor>

      {helperText && <>{helperText}</>}

      {/* Link Modal */}
      {showLinkModal && linkModalPosition && (
        <Popover
          open={showLinkModal}
          anchorReference="anchorPosition"
          anchorPosition={
            linkModalPosition
              ? { top: linkModalPosition.top, left: linkModalPosition.left }
              : { top: 200, left: 200 }
          }
          onClose={() => setShowLinkModal(false)}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'left',
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'left',
          }}
          PaperProps={{
            sx: {
              p: 2,
              borderRadius: 2,
              width: 280,
            },
          }}
        >
          <Stack spacing={2}>
            <Input
              fullWidth
              placeholder="Enter URL"
              value={linkValue}
              onChange={(e) => setLinkValue(e.target.value)}
            />

            <Stack direction="row" spacing={1} justifyContent="flex-end">
              <Button onClick={() => setShowLinkModal(false)}>Cancel</Button>
              <Button variant="contained" onClick={handleInsertLink}>
                Save
              </Button>
            </Stack>
          </Stack>
        </Popover>
      )}

      {/* Image Modal */}
      {showImageModal && imageModalPosition && (
        <Popover
          open={showImageModal}
          anchorReference="anchorPosition"
          anchorPosition={
            imageModalPosition
              ? { top: imageModalPosition.top, left: imageModalPosition.left }
              : { top: 200, left: 200 }
          }
          onClose={handleCloseImageModal}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'left',
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'left',
          }}
          PaperProps={{
            sx: {
              p: 2,
              borderRadius: 2,
              width: 300,
            },
          }}
        >
          <Typography variant="subtitle2" sx={{ mb: 2 }}>
            Upload or Paste Image URL
          </Typography>

          <Stack spacing={2}>
            <TextField
              size="small"
              placeholder="Enter image URL..."
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              fullWidth
            />

            <Button component="label" variant="outlined" disabled={uploading} fullWidth>
              {uploading ? 'Uploading...' : 'Upload Image'}
              <input type="file" accept="image/*" hidden onChange={handleFileChange} />
            </Button>

            <Stack direction="row" spacing={1} justifyContent="flex-end">
              <Button onClick={handleCloseImageModal}>Cancel</Button>
              <Button
                variant="contained"
                onClick={handleInsertImage}
                disabled={!imageUrl || uploading}
              >
                Insert Image
              </Button>
            </Stack>
          </Stack>
        </Popover>
      )}
    </>
  );
}
