'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

type DZRentitLogoProps = {
  className?: string;
  size?: 'sm' | 'md' | 'lg'; // Different sizes for different contexts
  variant?: 'horizontal' | 'icon'; // Full name or just icon
};

export function DZRentitLogo({ 
  className = '', 
  size = 'md', 
  variant = 'horizontal' 
}: DZRentitLogoProps) {
  // Define size classes
  const sizeClasses = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl'
  };
  
  const textSize = sizeClasses[size];
  
  if (variant === 'icon') {
    return (
      <Link href="/" className={`flex items-center ${className}`}>
        <Image
          src="/icon.svg"
          alt="DZ Rentit Logo"
          width={size === 'sm' ? 24 : size === 'md' ? 32 : 40}
          height={size === 'sm' ? 24 : size === 'md' ? 32 : 40}
        />
      </Link>
    );
  }
  
  return (
    <Link href="/" className={`flex items-center ${className}`}>
      <div className="flex items-center">
        <span className={`${textSize} font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent`}>
          DZ
        </span>
        <Image
          src="/icon.svg"
          alt="DZ Rentit Logo"
          width={size === 'sm' ? 20 : size === 'md' ? 28 : 36}
          height={size === 'sm' ? 20 : size === 'md' ? 28 : 36}
          className="mx-1"
        />
        <span className={`${textSize} font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent`}>
          Rentit
        </span>
      </div>
    </Link>
  );
}