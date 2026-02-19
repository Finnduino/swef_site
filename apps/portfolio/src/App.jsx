import React from 'react';
import ThreeBackground from './components/ThreeBackground';
import ErrorBoundary from './components/ErrorBoundary';
import { motion } from 'framer-motion';


const projects = [
  {
    title: "RAG²",
    year: "2025",
    category: "AI / Compliance",
    description: "Recursive RAG engine for compliance and regulatory analysis. Follows references to build a knowledge graph (RAG on RAG). Live at ragsq.xyz."
  },
  {
    title: "Dopamine",
    year: "2024–2025",
    category: "AI / Social",
    description: "AI companion platform focused on long-term memory and personality continuity. Explored agent architectures and persistent interaction loops."
  },
  {
    title: "BIM-Tron-300",
    year: "2024",
    category: "Computer Vision / Architecture",
    description: "Generates BIM floorplans from vectorized images. Built for Junction 2024 to turn messy inputs into structured models."
  },
  {
    title: "Oivaltaja.fi",
    year: "2023–2024",
    category: "EdTech / Full Stack",
    description: "AI-powered matriculation exam practice platform. Scaled to ~2.8k active users. Flask, Postgres, OpenAI APIs."
  },
  {
    title: "Benbot",
    year: "2022",
    category: "NLP / Discord",
    description: "Pre-ChatGPT conversational agent framework using GPT-3. Focused on system architecture and conversational tooling."
  },
  {
    title: "Simolaattori",
    year: "2020–WIP",
    category: "Game Dev / Unity",
    description: "Unity-based FPS sniper game. Long-running solo project with custom gameplay systems and engine-level architecture."
  },
  {
    title: "Squares Squared",
    year: "2020",
    category: "Mobile Game",
    description: "Hyper-casual mobile game. End-to-end development and Google Play release."
  },
  {
    title: "RGB Bowtie",
    year: "2018",
    category: "Hardware / Embedded",
    description: "Mass-production ready 3D-printed wearable with custom PCB and firmware. Managed manufacturing in China."
  },
  {
    title: "Greenhouse of the Future",
    year: "2017",
    category: "Robotics / Automation",
    description: "Self-maintaining Arduino-powered greenhouse. Awarded in Finnish robotics design competition."
  },
  {
    title: "Smart Alarm",
    year: "2014",
    category: "Hardware",
    description: "Light-reactive Arduino alarm clock. The spark for a lifelong interest in systems."
  }
];

function App() {
  return (
    <div className="relative w-full min-h-screen text-brand-white">
      <ErrorBoundary>
        <ThreeBackground />
      </ErrorBoundary>

      {/* Content Overlay */}
      <main className="relative z-10 flex flex-col items-center justify-center min-h-screen p-8 pointer-events-none">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="text-center pointer-events-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="mb-12"
          >
            <h2 className="text-sm md:text-base font-mono tracking-[0.5em] text-brand-accent mb-2 uppercase">Portfolio of</h2>
            <h1 className="text-6xl md:text-9xl font-serif font-bold tracking-tight mix-blend-difference leading-none">
              ALEKSIS NAULA
            </h1>
          </motion.div>

          <h1 className="text-4xl md:text-6xl font-serif font-bold tracking-tight mb-6 mix-blend-difference leading-none opacity-80">
            JACK OF <span className="text-brand-accent italic">ALL TRADES</span>
          </h1>
          <p className="text-lg md:text-xl font-light tracking-widest max-w-3xl mx-auto opacity-80 mb-8">
            ...BUT OFTEN BETTER THAN A MASTER OF ONE
          </p>
          {/* <div className="flex flex-col gap-2 opacity-60 text-sm md:text-base font-mono">

            <p>BUILDER • SHIPPING REAL SYSTEMS</p>
          </div> */}
        </motion.div>

        {/* Placeholder for scroll indicator or nav */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2, duration: 1 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2"
        >
          <div className="w-px h-24 bg-gradient-to-b from-brand-white to-transparent" />
        </motion.div>
      </main>

      {/* Projects Section */}
      <section className="relative z-10 min-h-screen bg-brand-black bg-opacity-95 backdrop-blur-sm flex flex-col items-center justify-center border-t border-brand-white/10 py-24">
        <div className="container mx-auto px-4">
          <h2 className="text-5xl font-serif mb-16 text-center">Selected Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project, index) => (
              <div
                key={index}
                className="group bg-white/5 p-8 min-h-64 border border-white/10 hover:border-brand-accent transition-colors duration-300 flex flex-col justify-between hover:bg-white/10"
              >
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <span className="font-mono text-xs text-brand-accent tracking-wider">{project.year}</span>
                    <span className="font-mono text-xs text-gray-400 uppercase">{project.category}</span>
                  </div>
                  <h3 className="text-2xl font-bold font-serif mb-4 group-hover:text-brand-white transition-colors">{project.title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{project.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <footer className="relative z-10 bg-brand-black border-t border-brand-white/10 py-12">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center opacity-60 hover:opacity-100 transition-opacity">
          <div className="mb-4 md:mb-0 text-center md:text-left">
            <h4 className="font-serif text-xl font-bold">Aleksis Naula</h4>
            <p className="text-xs font-mono mt-1 text-gray-500">Software Engineer & Builder</p>
          </div>

          <div className="flex gap-8 font-mono text-sm">
            <a href="mailto:aleksis.naula@gmail.com" className="hover:text-brand-accent transition-colors">aleksis.naula@gmail.com</a>
            <a href="https://www.linkedin.com/in/aleksis-naula/" target="_blank" rel="noopener noreferrer" className="hover:text-brand-accent transition-colors">LinkedIn</a>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
