import { NextRequest, NextResponse } from 'next/server';

// Import profile functions from cv-builder
let getPreviousCVs: any;
let clearPreviousCVs: any;

async function getCVFunctions() {
  if (!getPreviousCVs) {
    try {
      const cvModule = await import('../../../../cv-builder/src/mastra/tools/memory-tools.js');
      getPreviousCVs = cvModule.getPreviousCVs;
      clearPreviousCVs = cvModule.clearPreviousCVs;
    } catch (error) {
      console.error('Error loading CV functions:', error);
      // Return mock functions for development if import fails
      return {
        getPreviousCVs: () => [],
        clearPreviousCVs: () => {},
      };
    }
  }
  return { getPreviousCVs, clearPreviousCVs };
}

export async function GET() {
  try {
    const { getPreviousCVs } = await getCVFunctions();
    const cvs = getPreviousCVs();
    return NextResponse.json({ cvs, success: true });
  } catch (error) {
    console.error('Previous CVs GET error:', error);
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Unknown error',
        success: false 
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const { index } = body;
    
    if (typeof index !== 'number') {
      return NextResponse.json(
        { error: 'Index is required and must be a number' },
        { status: 400 }
      );
    }

    const { getPreviousCVs } = await getCVFunctions();
    const cvs = getPreviousCVs();
    
    if (index < 0 || index >= cvs.length) {
      return NextResponse.json(
        { error: 'Invalid index' },
        { status: 400 }
      );
    }

    // Remove the CV at the specified index
    // Since we're using in-memory storage, we need to clear and rebuild
    // For now, we'll return success and let the frontend handle the removal
    // In a real app, you'd have a proper delete function
    const { clearPreviousCVs } = await getCVFunctions();
    const updatedCVs = cvs.filter((_: any, i: number) => i !== index);
    
    // Clear and rebuild - this is a workaround for in-memory storage
    clearPreviousCVs();
    const profileModule = await import('../../../../cv-builder/src/mastra/tools/memory-tools.js');
    updatedCVs.forEach((cv: any) => {
      profileModule.addPreviousCV(cv);
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Previous CVs DELETE error:', error);
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Unknown error',
        success: false 
      },
      { status: 500 }
    );
  }
}

