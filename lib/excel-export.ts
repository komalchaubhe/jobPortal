import ExcelJS from 'exceljs'
import pool from './db'
import { Job } from '@/types/job'

export async function generateJobsExcel(): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook()
  const worksheet = workbook.addWorksheet('Jobs')

  const db = pool()
  // Fetch all jobs
  const result = await db.query('SELECT * FROM jobs ORDER BY created_at DESC')
  const jobs: Job[] = result.rows.map(row => ({
    id: row.id,
    company: row.company,
    job_title: row.job_title,
    location: row.location,
    experience: row.experience,
    skills: row.skills || [],
    responsibility: row.responsibility,
    source_url: row.source_url,
    created_at: row.created_at,
  }))

  // Define columns
  worksheet.columns = [
    { header: 'ID', key: 'id', width: 10 },
    { header: 'Company', key: 'company', width: 25 },
    { header: 'Job Title', key: 'job_title', width: 30 },
    { header: 'Location', key: 'location', width: 20 },
    { header: 'Experience', key: 'experience', width: 20 },
    { header: 'Skills', key: 'skills', width: 40 },
    { header: 'Responsibility', key: 'responsibility', width: 50 },
    { header: 'Source URL', key: 'source_url', width: 50 },
    { header: 'Created At', key: 'created_at', width: 20 },
  ]

  // Style header row
  worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } }
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF2563EB' }, // Primary blue
  }
  worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' }

  // Add data rows
  jobs.forEach((job) => {
    const row = worksheet.addRow({
      id: job.id,
      company: job.company,
      job_title: job.job_title,
      location: job.location,
      experience: job.experience,
      skills: Array.isArray(job.skills) ? job.skills.join(', ') : job.skills,
      responsibility: job.responsibility,
      source_url: job.source_url,
      created_at: typeof job.created_at === 'string' 
        ? new Date(job.created_at).toLocaleDateString()
        : job.created_at.toLocaleDateString(),
    })

    // Add hyperlink for source URL
    if (job.source_url) {
      row.getCell('source_url').value = {
        text: job.source_url,
        hyperlink: job.source_url,
      }
    }
  })

  // Freeze header row
  worksheet.views = [{ state: 'frozen', ySplit: 1 }]

  // Generate buffer
  const buffer = await workbook.xlsx.writeBuffer()
  return Buffer.from(buffer)
}

