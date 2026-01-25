'use client';

import React, { useState } from 'react';

interface StarRatingProps {
  rating: number;
  onRatingChange: (rating: number) => void;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  readonly?: boolean;
}

const StarRating: React.FC<StarRatingProps> = ({
  rating,
  onRatingChange,
  size = 'md',
  interactive = true,
  readonly = false,
}) => {
  const [hoverRating, setHoverRating] = useState(0);
  const [currentRating, setCurrentRating] = useState(rating);

  // Update local state when rating prop changes
  React.useEffect(() => {
    setCurrentRating(rating);
  }, [rating]);

  const handleClick = (starValue: number) => {
    if (readonly || !interactive) return;
    const newRating = starValue;
    setCurrentRating(newRating);
    onRatingChange(newRating);
  };

  const handleMouseEnter = (starValue: number) => {
    if (readonly || !interactive) return;
    setHoverRating(starValue);
  };

  const handleMouseLeave = () => {
    if (readonly || !interactive) return;
    setHoverRating(0);
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'w-5 h-5';
      case 'lg':
        return 'w-8 h-8';
      case 'md':
      default:
        return 'w-6 h-6';
    }
  };

  const stars = [1, 2, 3, 4, 5];

  return (
    <div className="flex items-center gap-1">
      {stars.map((star) => {
        const isFilled = star <= (hoverRating || currentRating);
        return (
          <button
            key={star}
            type="button"
            onClick={() => handleClick(star)}
            onMouseEnter={() => handleMouseEnter(star)}
            onMouseLeave={handleMouseLeave}
            className={`${getSizeClasses()} focus:outline-none focus:ring-2 focus:ring-primary rounded-full transition-colors ${
              interactive && !readonly ? 'cursor-pointer' : 'cursor-default'
            }`}
            disabled={readonly || !interactive}
            aria-label={`Rate ${star} out of 5 stars`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill={isFilled ? '#fbbf24' : 'none'}
              stroke={isFilled ? '#fbbf24' : '#d1d5db'}
              strokeWidth="1.5"
              className={`w-full h-full ${isFilled ? 'fill-current' : 'stroke-current'}`}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.563.563 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.563.563 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z"
              />
            </svg>
          </button>
        );
      })}
      <span className="ml-2 text-sm text-muted-foreground">
        {currentRating} out of 5
      </span>
    </div>
  );
};

export default StarRating;