export const getPageNumbers = (totalPages: number, page: number): (number | string)[] => {
  const delta = 2;
  const range: number[] = [];
  const rangeWithDots: (number | string)[] = [];
  let lastNumber: number | undefined;

  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= page - delta + 1 && i <= page + delta + 1)) {
      range.push(i);
    }
  }

  range.forEach((i) => {
    if (lastNumber) {
      if (i - lastNumber === 2) {
        rangeWithDots.push(lastNumber + 1);
      } else if (i - lastNumber !== 1) {
        rangeWithDots.push('...');
      }
    }
    rangeWithDots.push(i);
    lastNumber = i;
  });

  return rangeWithDots; // Returns an array like [1, 2, '...', 9, 10]
};

export const getPageButtonStyles = (pageNum: number | string, currentPage: number) => {
  const isCurrentPage = currentPage === pageNum; // Check if this is current page
  const isDots = pageNum === '...'; // Check if this is dots

  return {
    width: 32, // Fixed width for consistency
    height: 32, // Fixed height for consistency
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: isDots ? 'default' : 'pointer', // Change cursor based on if it's dots
    borderRadius: '50%', // Circular buttons
    backgroundColor: isCurrentPage ? '#255DA7' : 'transparent', // Highlight current page
    color: isCurrentPage ? 'primary.contrastText' : 'text.primary', // Text color
    // '&:hover': {
    //   backgroundColor: isDots ? 'transparent' : isCurrentPage ? 'primary.dark' : 'action.hover',
    // },
    '&:hover': {
      // If it's not dots, apply the background color depending on whether it's the current page
      backgroundColor:
        (isDots && 'transparent') || (isCurrentPage && 'primary.dark') || 'action.hover', // Hover effects except for dots
    },
  };
};
