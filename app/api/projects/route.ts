import { NextRequest, NextResponse } from 'next/server'
import { projectService } from '@/lib/projectService'

// CORS headers for public API access
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

// Handle CORS preflight requests
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: corsHeaders,
  })
}

// GET /api/projects - Get all projects
export async function GET(request: NextRequest) {
  try {
    const projects = await projectService.getProjects()
    
    // Return projects with proper JSON structure
    return NextResponse.json({
      success: true,
      data: projects,
      count: projects.length
    }, {
      headers: corsHeaders
    })
  } catch (error) {
    console.error('Error fetching projects:', error)
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch projects',
        data: []
      },
      { 
        status: 500,
        headers: corsHeaders
      }
    )
  }
}