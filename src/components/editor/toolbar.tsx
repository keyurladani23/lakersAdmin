import React, { createRef } from 'react';

import { StyledEditorToolbar } from './styles';

// ----------------------------------------------------------------------

export const linkButtonRef = createRef<HTMLButtonElement>();
export const imageButtonRef = createRef<HTMLButtonElement>();

export const formats = [
  'align',
  'background',
  'blockquote',
  'bold',
  'bullet',
  'code',
  'code-block',
  'color',
  'direction',
  'font',
  'formula',
  'header',
  'image',
  'indent',
  'italic',
  'link',
  'list',
  'script',
  'size',
  'strike',
  'table',
  'underline',
  'video',
];

type EditorToolbarProps = {
  id: string;
  simple?: boolean;
};

export default function Toolbar({ id, simple, ...other }: EditorToolbarProps) {
  return (
    <>
      <div id={id}>
        <div style={{ display: 'flex', flexWrap: 'wrap' }}>
          <div className="ql-formats">
            <select className="ql-header" defaultValue="">
              <option value="">Normal</option>
              <option value="1">Heading 1</option>
              <option value="2">Heading 2</option>
              <option value="3">Heading 3</option>
              <option value="4">Heading 4</option>
              <option value="5">Heading 5</option>
              <option value="6">Heading 6</option>
            </select>
          </div>

          <div className="ql-formats">
            <button type="button" className="ql-bold" />
            <button type="button" className="ql-italic" />
            <button type="button" className="ql-underline" />
            <button type="button" className="ql-strike" />
          </div>

          {!simple && (
            <>
              <div className="ql-formats">
                <select className="ql-color" />
                <select className="ql-background" />
              </div>

              <div className="ql-formats">
                <button type="button" className="ql-indent" value="-1" />
                <button type="button" className="ql-indent" value="+1" />
              </div>

              <div className="ql-formats">
                <button type="button" className="ql-script" value="super" />
                <button type="button" className="ql-script" value="sub" />
              </div>

              <div className="ql-formats">
                <button type="button" className="ql-code-block" />
                <button type="button" className="ql-blockquote" />
              </div>

              <div className="ql-formats">
                <button type="button" className="ql-formula" />
              </div>
            </>
          )}

          <div className="ql-formats">
            <button type="button" className="ql-list" value="ordered" />
            <button type="button" className="ql-list" value="bullet" />
          </div>

          {/* Link and Image buttons with refs */}
          <div className="ql-formats">
            <button ref={linkButtonRef} type="button" className="ql-link" title="Insert Link" />
            <button ref={imageButtonRef} type="button" className="ql-image" title="Insert Image" />
          </div>

          <div className="ql-formats">
            <button type="button" className="ql-clean" />
          </div>
        </div>
      </div>
      <StyledEditorToolbar {...other} />
    </>
  );
}
