import Image from "next/image";
import Link from "next/link";

type Course = {
  id: string;
  name: string;
  image: string;
  level: string;
  duration: string;
  price: number | string;
};

type CourseCardProps = {
  course: Course;
};

export default function CourseCard({ course }: CourseCardProps) {
  return (
    <div className="bg-white w-72 hover:shadow-xl rounded-lg shadow-lg overflow-hidden cursor-pointer">
      <Link href={`/courses/${course.id}`}>
        <Image
          src={course.image}
          alt={course.name}
          width={640}
          height={384}
          sizes="(max-width: 768px) 100vw, 288px"
          className="w-full h-48 object-cover"
        />
        <div className="flex-col flex p-4 gap-2">
          <h3 className="text-lg font-semibold">{course.name}</h3>
          <p className="text-sm text-neutral-600">
            Duration: {course.duration}
          </p>
          <p className="text-sm text-neutral-600">Level: {course.level}</p>
          <p className="text-sm text-neutral-700">
            Price: &#x20A6;{course.price}
          </p>
        </div>
      </Link>
    </div>
  );
}
