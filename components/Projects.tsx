'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { ExternalLink, Github } from 'lucide-react'
import { useTilt } from './useTilt'
import type { Project } from '@/lib/projects'

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const { ref, handleMouseMove, handleMouseLeave } = useTilt({ maxTilt: 10, scale: 1.03 })

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className='glass-card rounded-2xl overflow-hidden group'
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      {/* Image */}
      <div className='relative overflow-hidden h-52'>
        <Image
          src={project.image}
          alt={project.title}
          width={500}
          height={300}
          className='w-full h-full object-cover group-hover:scale-110 transition-transform duration-700'
        />
        {/* Hover overlay */}
        <div className='absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-400 flex items-end p-5'>
          <div className='flex gap-2 flex-wrap'>
            {project.tags.map((tag, i) => (
              <span
                key={i}
                className='text-xs px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-sm text-white border border-white/10'
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className='p-6'>
        <h3 className='font-semibold text-lg mb-2 text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors'>
          {project.title}
        </h3>
        <p className='text-[var(--text-secondary)] text-sm mb-5 leading-relaxed line-clamp-2'>
          {project.description}
        </p>
        <div className='flex items-center gap-5 flex-wrap'>
          <a
            href={project.link}
            target='_blank'
            rel='noopener noreferrer'
            className='inline-flex items-center gap-2 text-sm font-medium gradient-text hover:opacity-80 transition-opacity'
          >
            View Project
            <ExternalLink size={14} />
          </a>
          {project.github && (
            <a
              href={project.github}
              target='_blank'
              rel='noopener noreferrer'
              className='inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors'
            >
              <Github size={14} />
              GitHub
            </a>
          )}
        </div>
      </div>
    </motion.div>
  )
}

export default function Projects() {
  const [activeFilter, setActiveFilter] = useState('all')
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/projects')
      .then((res) => res.json())
      .then((data) => setProjects(data.projects || []))
      .catch(() => setProjects([]))
      .finally(() => setLoading(false))
  }, [])

  const filters = [
    { name: 'All', value: 'all' },
    { name: 'Web Apps', value: 'web' },
    { name: 'Clones', value: 'clone' },
  ]

  const filteredProjects =
    activeFilter === 'all'
      ? projects
      : projects.filter((p) => p.category === activeFilter)

  return (
    <section id='projects' className='section-padding relative overflow-hidden'>
      <div className='absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-slate-500/5 rounded-full blur-[120px]' />

      <div className='container mx-auto px-6 relative z-10'>
        <motion.div
          className='text-center mb-16'
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className='tag-pill px-4 py-1.5 rounded-full text-xs font-medium inline-block mb-4'>
            My Work
          </span>
          <h2 className='text-4xl sm:text-5xl font-bold mb-4'>
            Featured <span className='gradient-text'>Projects</span>
          </h2>
          <p className='text-[var(--text-secondary)] max-w-2xl mx-auto'>
            A showcase of my recent work demonstrating my skills and expertise
          </p>
        </motion.div>

        {/* Filters */}
        <div className='flex justify-center mb-12'>
          <div className='inline-flex rounded-xl bg-[var(--bg-glass)] border border-[var(--border-glass)] backdrop-blur-md p-1'>
            {filters.map((filter) => (
              <button
                key={filter.value}
                onClick={() => setActiveFilter(filter.value)}
                className={`px-5 py-2.5 text-sm font-medium rounded-lg transition-all duration-300 ${
                  activeFilter === filter.value
                    ? 'gradient-btn shadow-md'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {filter.name}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <p className='text-center text-[var(--text-secondary)]'>Loading projects...</p>
        ) : filteredProjects.length === 0 ? (
          <p className='text-center text-[var(--text-secondary)]'>No projects found.</p>
        ) : (
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
            {filteredProjects.map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index} />
            ))}
          </div>
        )}

        <motion.div
          className='text-center mt-14'
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <a
            href='https://github.com/Feven-Tolosa'
            target='_blank'
            rel='noopener noreferrer'
            className='inline-flex items-center gap-2 outline-btn px-8 py-3.5 rounded-xl font-medium'
          >
            <Github size={18} />
            View More on GitHub
          </a>
        </motion.div>
      </div>
    </section>
  )
}
