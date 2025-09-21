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

// GET /api/projects/[id] - Get project by ID or slug
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    // Try to get project by ID first, then by slug
    let project = await projectService.getProject(id)
    
    if (!project) {
      project = await projectService.getProjectBySlug(id)
    }
    
    if (!project) {
      return NextResponse.json(
        {
          success: false,
          error: 'Project not found',
          data: null
        },
        { 
          status: 404,
          headers: corsHeaders
        }
      )
    }
    
    return NextResponse.json({
      success: true,
      data: project
    }, {
      headers: corsHeaders
    })
  } catch (error) {
    console.error('Error fetching project:', error)
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch project',
        data: null
      },
      { 
        status: 500,
        headers: corsHeaders
      }
    )
  }
}