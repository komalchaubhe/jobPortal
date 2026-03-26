import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { Job, JobsResponse } from '@/types/job'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const search = (searchParams.get('search') || '').trim().slice(0, 100)
    const location = (searchParams.get('location') || '').trim().slice(0, 100)
    const skills = (searchParams.get('skills') || '').trim().slice(0, 100)
    const experience = (searchParams.get('experience') || '').trim().slice(0, 100)
    const responsibility = (searchParams.get('responsibility') || '').trim().slice(0, 100)
    const jobType = (searchParams.get('jobType') || '').trim().slice(0, 50)
    const workMode = (searchParams.get('workMode') || '').trim().slice(0, 50)
    
    // Add bounds checking to pagination parameters
    const page = Math.max(1, parseInt(searchParams.get('page') || '1') || 1)
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '10') || 10))
    const offset = (page - 1) * limit

    let query = 'SELECT * FROM jobs WHERE 1=1'
    const params: any[] = []
    let paramCount = 0

    if (search) {
      paramCount++
      query += ` AND (company ILIKE $${paramCount} OR job_title ILIKE $${paramCount})`
      params.push(`%${search}%`)
    }

    if (location) {
      paramCount++
      query += ` AND location ILIKE $${paramCount}`
      params.push(`%${location}%`)
    }

    if (skills) {
      paramCount++
      query += ` AND $${paramCount} = ANY(skills)`
      params.push(skills)
    }

    if (experience) {
      paramCount++
      query += ` AND experience ILIKE $${paramCount}`
      params.push(`%${experience}%`)
    }

    if (responsibility) {
      paramCount++
      query += ` AND responsibility ILIKE $${paramCount}`
      params.push(`%${responsibility}%`)
    }

    if (jobType) {
      paramCount++
      query += ` AND job_type = $${paramCount}`
      params.push(jobType)
    }

    if (workMode) {
      paramCount++
      query += ` AND work_mode = $${paramCount}`
      params.push(workMode)
    }

    const db = pool()
    
    // Get total count
    const countQuery = query.replace('SELECT *', 'SELECT COUNT(*)')
    const countResult = await db.query(countQuery, params)
    const total = parseInt(countResult.rows[0].count)

    // Get paginated results
    paramCount++
    const limitParam = paramCount
    paramCount++
    const offsetParam = paramCount
    query += ` ORDER BY created_at DESC LIMIT $${limitParam} OFFSET $${offsetParam}`
    params.push(limit, offset)

    const result = await db.query(query, params)
    const jobs: Job[] = result.rows.map(row => ({
      id: row.id,
      company: row.company,
      job_title: row.job_title,
      location: row.location,
      experience: row.experience,
      skills: row.skills || [],
      responsibility: row.responsibility,
      source_url: row.source_url,
      job_type: row.job_type,
      work_mode: row.work_mode,
      created_at: row.created_at,
    }))

    const response: JobsResponse = {
      jobs,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Error fetching jobs:', error)
    return NextResponse.json(
      { error: 'Failed to fetch jobs' },
      { status: 500 }
    )
  }
}

