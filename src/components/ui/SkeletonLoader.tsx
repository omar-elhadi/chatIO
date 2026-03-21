import React from "react";

interface SkeletonLoaderProps {
  lines?: number;
  width?: string | number;
  height?: string | number;
  className?: string;
  animated?: boolean;
  variant?: "text" | "circular" | "rectangular";
}

/**
 * Skeleton Loader Component
 * Shows placeholder while content is loading
 */
export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  lines = 3,
  width = "100%",
  height = "12px",
  className = "",
  animated = true,
  variant = "rectangular",
}) => {
  if (variant === "circular") {
    return (
      <div
        className={`skeleton ${animated ? "animate" : ""} rounded-full ${className}`}
        style={{
          width: width,
          height: height,
        }}
        role="status"
        aria-label="Loading"
      />
    );
  }

  return (
    <div className={className} role="status" aria-label="Loading content">
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className={`skeleton ${animated ? "animate" : ""} mb-3`}
          style={{
            width: i === lines - 1 ? "80%" : "100%",
            height: height,
          }}
        />
      ))}
    </div>
  );
};

/**
 * Room List Skeleton
 */
export const RoomListSkeleton: React.FC = () => (
  <div className="space-y-2">
    {Array.from({ length: 5 }).map((_, i) => (
      <SkeletonLoader
        key={i}
        lines={1}
        width="100%"
        height="40px"
        className="rounded-md"
      />
    ))}
  </div>
);

/**
 * Message List Skeleton
 */
export const MessageListSkeleton: React.FC = () => (
  <div className="space-y-4 p-4">
    {Array.from({ length: 3 }).map((_, i) => (
      <div key={i} className="flex gap-3">
        <SkeletonLoader
          variant="circular"
          width="32px"
          height="32px"
          animated={false}
        />
        <div className="flex-1">
          <SkeletonLoader lines={2} height="12px" />
        </div>
      </div>
    ))}
  </div>
);

/**
 * Member List Skeleton
 */
export const MemberListSkeleton: React.FC = () => (
  <div className="space-y-2">
    {Array.from({ length: 4 }).map((_, i) => (
      <div key={i} className="flex gap-2 items-center">
        <SkeletonLoader
          variant="circular"
          width="24px"
          height="24px"
          animated={false}
        />
        <SkeletonLoader lines={1} width="60%" height="12px" />
      </div>
    ))}
  </div>
);
