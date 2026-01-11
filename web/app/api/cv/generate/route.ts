import { NextRequest, NextResponse } from 'next/server';

// Import CV generation function
let generateCV: any;

async function getCVFunction() {
  if (!generateCV) {
    try {
      const cvModule = await import('../../../../cv-builder/src/mastra/workflows/generate-cv.workflow.js');
      generateCV = cvModule.generateCV;
    } catch (error) {
      console.error('Error loading CV function:', error);
      // Return a mock function for development if import fails
      return async () => {
        throw new Error('CV generation not available. Please ensure cv-builder is properly set up.');
      };
    }
  }
  return generateCV;
}

export async function POST(request: NextRequest) {
  try {
    const { jobDescription, preferredFormat = 'Markdown' } = await request.json();
    
    if (!jobDescription) {
      return NextResponse.json(
        { error: 'Job description is required' },
        { status: 400 }
      );
    }

    const generateCVFunction = await getCVFunction();
    const cvText = await generateCVFunction(jobDescription, preferredFormat);

    return NextResponse.json({
      cvText,
      success: true,
    });
  } catch (error) {
    console.error('CV generation error:', error);
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Failed to generate CV',
        success: false 
      },
      { status: 500 }
    );
  }
}

