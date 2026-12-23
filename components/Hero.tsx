import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { motion } from 'framer-motion';
import { ArrowRight, FileText, Linkedin, Github } from 'lucide-react';
import FloatingGeometry from './FloatingGeometry';
import { PERSONAL_INFO } from '../constants';

const Hero: React.FC = () => {
  return (
    <section
      id="home"
      className="relative min-h-[90vh] flex flex-col md:flex-row items-center justify-between px-6 lg:px-24 pt-28 md:pt-24 pb-12 overflow-hidden bg-white dark:bg-gray-950 transition-colors duration-300"
    >
      {/* Background Decor (removed in Phase 3) */}
      <div className="absolute top-0 left-0 w-full h-full -z-10 opacity-30" aria-hidden="true">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-indigo-200 dark:bg-indigo-900/20 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-100 dark:bg-blue-900/20 rounded-full blur-[120px]" />
      </div>

      {/* Left Column */}
      <motion.div
        initial={{ opacity: 0, x: -32 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7 }}
        className="flex-1 z-10 space-y-6 max-w-2xl"
      >
        <div className="space-y-3">
          <p className="text-indigo-700 dark:text-indigo-400 font-semibold tracking-wide text-sm">
            {PERSONAL_INFO.status}
          </p>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-gray-900 dark:text-white leading-tight">
            {PERSONAL_INFO.name}
          </h1>

          <p className="text-2xl md:text-3xl font-medium text-gray-600 dark:text-gray-400">
            {PERSONAL_INFO.role}
          </p>
        </div>

        <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed max-w-xl">
          {PERSONAL_INFO.tagline}
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <a
            href="#projects"
            className="px-6 py-3.5 bg-indigo-600 text-white rounded-full font-semibold inline-flex items-center gap-2 hover:bg-indigo-700 transition-colors"
          >
            View projects <ArrowRight size={18} aria-hidden="true" />
          </a>

          <a
            href={PERSONAL_INFO.resume}
            target="_blank"
            rel="noreferrer"
            className="px-6 py-3.5 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-full font-semibold inline-flex items-center gap-2 border border-gray-200 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            <FileText size={18} aria-hidden="true" />
            Resume
          </a>

          <a
            href={PERSONAL_INFO.github}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub profile"
            className="p-3.5 text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 bg-white dark:bg-gray-900 rounded-full transition-colors border border-gray-200 dark:border-gray-800"
          >
            <Github size={20} aria-hidden="true" />
          </a>

          <a
            href={PERSONAL_INFO.linkedin}
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn profile"
            className="p-3.5 text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 bg-white dark:bg-gray-900 rounded-full transition-colors border border-gray-200 dark:border-gray-800"
          >
            <Linkedin size={20} aria-hidden="true" />
          </a>
        </div>
      </motion.div>

      {/* Right Column (replaced with results panel in Phase 3) */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="flex-1 w-full h-[360px] md:h-[520px] cursor-grab active:cursor-grabbing"
        aria-hidden="true"
      >
        <Canvas dpr={[1, 2]} gl={{ antialias: true }} frameloop="always">
          <PerspectiveCamera makeDefault position={[0, 0, 5]} />
          <ambientLight intensity={0.6} />
          <pointLight position={[10, 10, 10]} intensity={1.2} />
          <spotLight position={[-10, 10, 10]} angle={0.2} penumbra={1} intensity={1} />
          <Suspense fallback={null}>
            <FloatingGeometry />
          </Suspense>
          <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.5} />
        </Canvas>
      </motion.div>
    </section>
  );
};

export default Hero;
