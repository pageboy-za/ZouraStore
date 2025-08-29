export interface CourseSession {
  sessionId: string;
  startDate: string;
  endDate: string;
  maxStudents: number;
  currentEnrollments: number;
}

export interface Course {
  courseId: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  sessions: CourseSession[];
}

export interface BasketItem {
  course: Course;
  selectedSessionId: string;
  quantity: number;
}