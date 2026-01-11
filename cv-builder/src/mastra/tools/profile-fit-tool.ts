// Profile-Job Fit Analysis Tool
// Analyzes how well the user's profile matches the job requirements

import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { getUserProfile } from './memory-tools';
import { jdAnalyzerAgent } from '../agents/jd-analyzer.agent';

export const analyzeProfileFitTool = createTool({
  id: 'analyze-profile-fit',
  description: 'Analyze how well the user profile matches the job description requirements and provide recommendations',
  inputSchema: z.object({
    jobDescription: z.string().describe('The job description text to analyze'),
  }),
  outputSchema: z.object({
    fitScore: z.number().describe('Overall fit score from 0-100'),
    strengths: z.array(z.string()).describe('What matches well in the profile'),
    gaps: z.array(z.string()).describe('Missing requirements or weak areas'),
    recommendations: z.array(z.string()).describe('Specific recommendations to improve the profile'),
    shouldIncludeExperiences: z.array(z.string()).describe('Which experiences are most relevant and should be emphasized'),
    shouldExcludeExperiences: z.array(z.string()).describe('Which experiences are less relevant and could be de-emphasized or excluded'),
  }),
  execute: async (inputData) => {
    try {
      const userProfile = getUserProfile();
      const jobDescription = inputData.jobDescription;

      // Analyze the job description
      const jobAnalysisResponse = await jdAnalyzerAgent.generate([
        {
          role: 'user',
          content: `Analyze this job description and extract the structured requirements:\n\n${jobDescription}`,
        },
      ]);

      // Parse job analysis
      let jobAnalysis;
      try {
        jobAnalysis = JSON.parse(jobAnalysisResponse.text);
      } catch (error) {
        const jsonMatch = jobAnalysisResponse.text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          jobAnalysis = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error('Failed to parse job analysis result');
        }
      }

      // Analyze fit
      const strengths: string[] = [];
      const gaps: string[] = [];
      const recommendations: string[] = [];
      const shouldIncludeExperiences: string[] = [];
      const shouldExcludeExperiences: string[] = [];
      let fitScore = 0;
      let scoreFactors = 0;

      // Check required skills match
      const userSkillsLower = userProfile.skills.map(s => s.toLowerCase());
      const requiredSkills = jobAnalysis.requiredSkills || [];
      const niceToHaveSkills = jobAnalysis.niceToHaveSkills || [];
      
      let matchedRequired = 0;
      requiredSkills.forEach((skill: string) => {
        const skillLower = skill.toLowerCase();
        if (userSkillsLower.some(us => us.includes(skillLower) || skillLower.includes(us))) {
          matchedRequired++;
          strengths.push(`Has required skill: ${skill}`);
        } else {
          gaps.push(`Missing required skill: ${skill}`);
          recommendations.push(`Consider adding or highlighting experience with: ${skill}`);
        }
      });

      if (requiredSkills.length > 0) {
        const requiredMatchPercent = (matchedRequired / requiredSkills.length) * 100;
        fitScore += requiredMatchPercent * 0.4; // 40% weight for required skills
        scoreFactors += 0.4;
      }

      // Check nice-to-have skills
      let matchedNiceToHave = 0;
      niceToHaveSkills.forEach((skill: string) => {
        const skillLower = skill.toLowerCase();
        if (userSkillsLower.some(us => us.includes(skillLower) || skillLower.includes(us))) {
          matchedNiceToHave++;
          strengths.push(`Has nice-to-have skill: ${skill}`);
        }
      });

      if (niceToHaveSkills.length > 0) {
        const niceToHaveMatchPercent = (matchedNiceToHave / niceToHaveSkills.length) * 100;
        fitScore += niceToHaveMatchPercent * 0.2; // 20% weight for nice-to-have
        scoreFactors += 0.2;
      }

      // Analyze experience relevance
      userProfile.experience.forEach((exp) => {
        const expText = `${exp.role} ${exp.company} ${exp.bullets.join(' ')}`.toLowerCase();
        const jobKeywords = jobAnalysis.keywords || [];
        
        let relevanceScore = 0;
        jobKeywords.forEach((keyword: string) => {
          if (expText.includes(keyword.toLowerCase())) {
            relevanceScore++;
          }
        });

        // Check if role title matches
        const roleTitleLower = jobAnalysis.roleTitle?.toLowerCase() || '';
        if (exp.role.toLowerCase().includes(roleTitleLower) || roleTitleLower.includes(exp.role.toLowerCase())) {
          relevanceScore += 3;
        }

        if (relevanceScore > 2) {
          shouldIncludeExperiences.push(`${exp.role} at ${exp.company} - highly relevant`);
        } else if (relevanceScore === 0) {
          shouldExcludeExperiences.push(`${exp.role} at ${exp.company} - not relevant for this role`);
        }
      });

      // Check years of experience
      if (jobAnalysis.requiredYearsExperience && jobAnalysis.requiredYearsExperience !== 'unknown') {
        const expYearsMatch = jobAnalysis.requiredYearsExperience.match(/(\d+)/);
        if (expYearsMatch) {
          const requiredYears = parseInt(expYearsMatch[1]);
          const userExpCount = userProfile.experience.length;
          
          if (userExpCount >= requiredYears) {
            strengths.push(`Meets experience requirement: ${jobAnalysis.requiredYearsExperience}`);
            fitScore += 20;
          } else {
            gaps.push(`May not meet experience requirement: ${jobAnalysis.requiredYearsExperience}`);
            recommendations.push(`Consider emphasizing projects or relevant coursework to compensate for experience gap`);
            fitScore += Math.max(0, (userExpCount / requiredYears) * 20);
          }
          scoreFactors += 0.2;
        }
      }

      // Check projects relevance
      userProfile.projects.forEach((project) => {
        const projectText = `${project.name} ${project.description} ${project.technologies.join(' ')}`.toLowerCase();
        const jobKeywords = jobAnalysis.keywords || [];
        const relevantKeywords = jobKeywords.filter((keyword: string) => 
          projectText.includes(keyword.toLowerCase())
        );
        if (relevantKeywords.length > 0) {
          strengths.push(`Project "${project.name}" is relevant (matches: ${relevantKeywords.join(', ')})`);
        }
      });

      // Normalize fit score
      if (scoreFactors > 0) {
        fitScore = Math.min(100, Math.round(fitScore / scoreFactors));
      } else {
        fitScore = 50; // Default if no clear criteria
      }

      // Add general recommendations if score is low
      if (fitScore < 60) {
        recommendations.push('Consider adding more relevant experience or projects that match the job requirements');
        recommendations.push('Review the job description keywords and ensure your skills section includes relevant technologies');
      }

      return {
        fitScore,
        strengths,
        gaps,
        recommendations,
        shouldIncludeExperiences,
        shouldExcludeExperiences,
      };
    } catch (error) {
      return {
        fitScore: 0,
        strengths: [],
        gaps: ['Failed to analyze profile fit'],
        recommendations: ['Please try again or check your profile data'],
        shouldIncludeExperiences: [],
        shouldExcludeExperiences: [],
      };
    }
  },
});

