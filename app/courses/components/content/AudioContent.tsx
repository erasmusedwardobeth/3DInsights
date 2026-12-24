// components/AudioContent.tsx

type AudioContentProps = {
  url: string;
  title: string;
};

export default function AudioContent({ url, title }: AudioContentProps) {
  return (
    <div className="bg-white p-4 mt-12 rounded-lg shadow-lg w-full h-30">
      <h2 className="text-xl font-semibold mb-4 text-lms-green">{title}</h2>
      {/* eslint-disable-next-line jsx-a11y-x/media-has-caption -- Source course data has no caption track; the lesson title remains visible as the audio label. */}\n      <audio controls aria-label={title} className="w-full">
        <source src={url} type="audio/mpeg" />
        Your browser does not support the audio element.
      </audio>
    </div>
  );
}
