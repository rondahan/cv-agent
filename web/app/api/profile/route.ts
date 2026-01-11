import { NextRequest, NextResponse } from 'next/server';

// Import profile functions from cv-builder
let getUserProfile: any;
let setSummary: any;
let addSkill: any;
let addExperience: any;
let addProject: any;

async function getProfileFunctions() {
  if (!getUserProfile) {
    try {
      const profileModule = await import('../../../cv-builder/src/mastra/tools/memory-tools.js');
      getUserProfile = profileModule.getUserProfile;
      setSummary = profileModule.setSummary;
      addSkill = profileModule.addSkill;
      addExperience = profileModule.addExperience;
      addProject = profileModule.addProject;
    } catch (error) {
      console.error('Error loading profile functions:', error);
      // Return mock functions for development if import fails
      return {
        getUserProfile: () => ({ summary: '', experience: [], projects: [], skills: [], education: [] }),
        setSummary: () => {},
        addSkill: () => {},
        addExperience: () => {},
        addProject: () => {},
      };
    }
  }
  return { getUserProfile, setSummary, addSkill, addExperience, addProject };
}

export async function GET() {
  try {
    const { getUserProfile } = await getProfileFunctions();
    const profile = getUserProfile();
    return NextResponse.json({ profile, success: true });
  } catch (error) {
    console.error('Profile GET error:', error);
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Unknown error',
        success: false 
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, data } = body;
    
    const { setSummary, addSkill, addExperience, addProject } = await getProfileFunctions();

    switch (action) {
      case 'setSummary':
        setSummary(data.summary);
        break;
      case 'addSkill':
        addSkill(data.skill);
        break;
      case 'addExperience':
        addExperience(data);
        break;
      case 'addProject':
        addProject(data);
        break;
      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Profile POST error:', error);
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Unknown error',
        success: false 
      },
      { status: 500 }
    );
  }
}

