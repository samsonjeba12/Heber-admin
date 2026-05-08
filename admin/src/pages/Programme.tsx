/* eslint-disable @typescript-eslint/no-explicit-any */
// components/Programme.tsx
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {  
  filterByProgramType, 
  clearFilters,
  fetchPrograms 
} from '@/features/programs/programsSlice'; 
import type { RootState } from '@/lib/store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Filter } from 'lucide-react';

const Programme = () => {
  const dispatch = useDispatch();
  const { 
    data, 
    filteredData,  
    loading, 
    error 
  } = useSelector((state: RootState) => state.programs);

  // Fetch programs on component mount
  useEffect(() => {
    dispatch(fetchPrograms() as any);
  }, [dispatch]);

  // Filter by program type only
  const handleProgramTypeFilter = (type: string) => {
    dispatch(filterByProgramType(type));
  }; 

  // Clear all filters
  const handleClearFilters = () => {
    dispatch(clearFilters());
  };

  // Use filteredData for display instead of data
  const displayData = filteredData.length > 0 ? filteredData : data;

  if (loading) return (
    <div className="container mx-auto p-6 space-y-6">
      <Skeleton className="h-8 w-64" />
      <div className="space-y-4">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
      </div>
    </div>
  );

  if (error) return (
    <div className="container mx-auto p-6">
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>Error loading programs: {error}</AlertDescription>
      </Alert>
    </div>
  );

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Programmes</h1>
        <p className="text-muted-foreground">
          Manage and filter through available programs
        </p>
      </div>
      
      {/* Filter Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
          <CardDescription>
            Filter programs by type or clear all filters
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col space-y-4">
            <div className="flex flex-col space-y-2">
              <h3 className="text-sm font-medium">Quick Filters</h3>
              <div className="flex flex-wrap gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleProgramTypeFilter('ug')}
                >
                  UG Only
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleProgramTypeFilter('pg')}
                >
                  PG Only
                </Button>  
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={handleClearFilters}
                >
                  Clear All Filters
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Program List */}
      <Card>
        <CardHeader>
          <CardTitle>Programs ({displayData.length})</CardTitle>
          <CardDescription>
            List of all available programs matching your criteria
          </CardDescription>
        </CardHeader>
        <CardContent>
          {displayData.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Program Name</TableHead>
                  <TableHead>Type</TableHead> 
                  <TableHead>Department</TableHead>
                  <TableHead>Duration (Months)</TableHead>
                  <TableHead>Semesters</TableHead> 
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayData.map((program) => (
                  <TableRow key={program.id}>
                    <TableCell className="font-medium">{program.pgm_name}</TableCell>
                    <TableCell>
                      <Badge 
                        variant={program.pgm_type === 'ug' ? 'default' : 'secondary'}
                        className={program.pgm_type === 'ug' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'}
                      >
                        {program.pgm_type?.toUpperCase()}
                      </Badge>
                    </TableCell> 
                    <TableCell>{program.dept_name}</TableCell>
                    <TableCell>{program.months}</TableCell>
                    <TableCell>{program.sems}</TableCell> 
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8">
              <div className="text-muted-foreground">
                No programs found matching your filters.
              </div>
              <Button 
                variant="link" 
                onClick={handleClearFilters}
                className="mt-2"
              >
                Clear filters to see all programs
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Programme;