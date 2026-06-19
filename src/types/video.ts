export interface VideoReview {
  id: string;
  userId: string;
  userName: string;
  courseId: string;
  courseTitle: string;
  videoUrl: string;
  thumbnail: string;
  duration: number;
  status: 'pending' | 'reviewing' | 'reviewed';
  reviewScore: number | null;
  reviewComment: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  uploadedAt: string;
  title: string;
}
