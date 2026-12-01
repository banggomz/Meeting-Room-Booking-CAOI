import { useState } from 'react';

interface RoomImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function RoomImage({ src, alt, className = '' }: RoomImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        aria-label={alt}
        className={`flex items-center justify-center bg-gradient-to-br from-ceva-navy via-ceva-blue/80 to-ceva-navy ${className}`}
      >
        <span className="material-symbols-outlined text-light-brown/70 text-[40px]" aria-hidden="true">
          meeting_room
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
