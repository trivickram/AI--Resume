interface LoadingSkeletonProps {
  className?: string
}

export default function LoadingSkeleton({ className = "" }: LoadingSkeletonProps) {
  return <div className={`skeleton rounded-lg ${className}`} />
}
