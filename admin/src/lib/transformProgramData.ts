/* eslint-disable @typescript-eslint/no-explicit-any */
// lib/transformProgramData.ts
export const transformProgramData = (apiData: any) => {
  if (!apiData || !apiData.departments || !Array.isArray(apiData.departments)) return [];

  const transformedData = [];

  for (const department of apiData.departments) {
    if (!department.program_Types || !Array.isArray(department.program_Types)) continue;
    
    for (const programType of department.program_Types) {
      if (!programType.programs || !Array.isArray(programType.programs)) continue;
      
      for (const program of programType.programs) {
        transformedData.push({
          id: program._id || program.program_id || '',
          stream: "aided", // Default value
          pgm_type: programType.program_type ? programType.program_type.toLowerCase() : '',
          pgm_name: program.program_name || '',
          dept_name: department.department_name || '',
          months: program.total_years ? (program.total_years * 12).toString() : '0',
          sems: program.total_semester ? program.total_semester.toString() : '0',
          shift: program.total_semester, // Default value
          description: program.program_name || '',
          createdat: new Date().toLocaleString(), // You might want to get this from API
          originalData: program
        });
      }
    }
  }

  return transformedData;
};