// AWS Configuration - Replace with your actual values
export const AWS_CONFIG = {
  // Cognito Configuration
  cognito: {
    userPoolId: process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID || "us-east-1_XXXXXXXXX",
    userPoolWebClientId: process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID || "xxxxxxxxxxxxxxxxxxxxxxxxxx",
    region: process.env.NEXT_PUBLIC_AWS_REGION || "us-east-1",
    domain: process.env.NEXT_PUBLIC_COGNITO_DOMAIN || "your-domain.auth.us-east-1.amazoncognito.com",
  },

  // API Gateway Configuration
  apiGateway: {
    baseUrl: process.env.NEXT_PUBLIC_API_GATEWAY_URL || "https://your-api-id.execute-api.us-east-1.amazonaws.com/prod",
    region: process.env.NEXT_PUBLIC_AWS_REGION || "us-east-1",
  },

  // S3 Configuration
  s3: {
    region: process.env.NEXT_PUBLIC_AWS_REGION || "us-east-1",
    bucketName: process.env.NEXT_PUBLIC_S3_BUCKET_NAME || "hiremate-resumes-bucket",
  },
}

export const API_ENDPOINTS = {
  // Job Management
  jobs: "/jobs",
  createJob: "/jobs",

  // Resume Management
  getPresignedUrl: "/resumes/presigned-url",

  // Candidate Management
  candidates: "/candidates",

  // Interview Management
  interviews: "/interviews",
  scheduleInterview: "/interviews",

  // User Management
  userProfile: "/users/profile",
}
