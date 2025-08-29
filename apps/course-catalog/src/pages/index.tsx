import { GetStaticProps } from 'next'
import { Course } from '@zuora-checkout/shared-types'
import CourseCard from '@/components/CourseCard'
import fs from 'fs'
import path from 'path'

interface HomeProps {
  course: Course
}

export default function Home({ course }: HomeProps) {
  return (
    <div>
      <h2>Available Courses</h2>
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', 
        gap: '20px',
        marginTop: '20px'
      }}>
        <CourseCard course={course} />
      </div>
    </div>
  )
}

export const getStaticProps: GetStaticProps = async () => {
  const coursesPath = path.join(process.cwd(), '../../data/courses.json')
  const courseData = fs.readFileSync(coursesPath, 'utf8')
  const course: Course = JSON.parse(courseData)

  return {
    props: {
      course
    }
  }
}