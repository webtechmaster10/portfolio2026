import { useEffect, useRef } from 'react';
import { Experience } from '../three/Experience';

export default function ThreeBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const experience = new Experience(canvasRef.current);
    return () => experience.dispose();
  }, []);

  return <canvas ref={canvasRef} id="bg" />;
}