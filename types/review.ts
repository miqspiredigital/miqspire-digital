export interface ClientReviewSubmission {
  id: string;
  name: string;
  designation: string;
  company_name: string | null;
  email: string;
  mobile_number: string;
  project_name: string;
  rating: number;
  comment: string;
  status: "pending" | "approved" | "rejected";
  published_review_id: string | null;
  created_at: string;
}

export interface PublishedAgencyReview {
  id: string;
  client_name: string;
  role_or_org: string;
  rating: number;
  comment: string;
}