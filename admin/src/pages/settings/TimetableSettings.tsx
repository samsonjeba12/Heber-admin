import   { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label"; 
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Upload, AlertCircle, Trash2, RefreshCw, Database, RefreshCcw } from "lucide-react";
import { toast } from "sonner";

const APP_URL = "http://117.232.64.75/api";

const TimetableSettings = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [departmentCode, setDepartmentCode] = useState("");
  const [staffId, setStaffId] = useState("");
  const [isLoading, setIsLoading] = useState({
    migrate: false,
    resetAll: false,
    resetDept: false,
    syncAll: false,
    syncStaff: false,
  });

  // Handle CSV file upload
  const handleFileUpload = async () => {
    if (!selectedFile) {
      toast.error("Please select a CSV file first");
      return;
    }

    setIsLoading(prev => ({ ...prev, migrate: true }));
    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await fetch(`${APP_URL}/timetable/migrate`, {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        toast.success("Timetable migrated successfully!");
        setSelectedFile(null);
        // Reset file input
        const fileInput = document.getElementById("csv-upload") as HTMLInputElement;
        if (fileInput) fileInput.value = "";
      } else {
        throw new Error("Migration failed");
      }
    } catch (error) {
      toast.error("Failed to migrate timetable");
      console.error(error);
    } finally {
      setIsLoading(prev => ({ ...prev, migrate: false }));
    }
  };

  // Reset all department timetables
  const handleResetAll = async () => {
    if (!confirm("Are you sure you want to reset ALL department timetables? This action cannot be undone.")) {
      return;
    }

    setIsLoading(prev => ({ ...prev, resetAll: true }));
    try {
      const response = await fetch(`${APP_URL}/reset-all`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast.success("All department timetables have been reset!");
      } else {
        throw new Error("Reset failed");
      }
    } catch (error) {
      toast.error("Failed to reset all timetables");
      console.error(error);
    } finally {
      setIsLoading(prev => ({ ...prev, resetAll: false }));
    }
  };

  // Reset single department timetable
  const handleResetDepartment = async () => {
    if (!departmentCode.trim()) {
      toast.error("Please enter a department code");
      return;
    }

    if (!confirm(`Are you sure you want to reset timetable for department ${departmentCode}?`)) {
      return;
    }

    setIsLoading(prev => ({ ...prev, resetDept: true }));
    try {
      const response = await fetch(`${APP_URL}/reset/${departmentCode}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast.success(`Timetable for department ${departmentCode} has been reset!`);
        setDepartmentCode("");
      } else {
        throw new Error("Department reset failed");
      }
    } catch (error) {
      toast.error(`Failed to reset department ${departmentCode}`);
      console.error(error);
    } finally {
      setIsLoading(prev => ({ ...prev, resetDept: false }));
    }
  };

  // Sync all staff timetables
  const handleSyncAllStaffs = async () => {
    setIsLoading(prev => ({ ...prev, syncAll: true }));
    try {
      const response = await fetch(`${APP_URL}/staff/allTimeTableSync`, {
        method: "POST",
      });

      if (response.ok) {
        toast.success("All staff timetables synchronized successfully!");
      } else {
        throw new Error("Sync failed");
      }
    } catch (error) {
      toast.error("Failed to sync all staff timetables");
      console.error(error);
    } finally {
      setIsLoading(prev => ({ ...prev, syncAll: false }));
    }
  };

  // Sync single staff timetable
  const handleSyncStaff = async () => {
    if (!staffId.trim()) {
      toast.error("Please enter a staff ID");
      return;
    }

    setIsLoading(prev => ({ ...prev, syncStaff: true }));
    try {
      const response = await fetch(`${APP_URL}/staff/sync-timetable/${staffId}`, {
        method: "GET",
      });

      if (response.ok) {
        toast.success(`Staff ${staffId} timetable synchronized!`);
        setStaffId("");
      } else {
        throw new Error("Staff sync failed");
      }
    } catch (error) {
      toast.error(`Failed to sync staff ${staffId}`);
      console.error(error);
    } finally {
      setIsLoading(prev => ({ ...prev, syncStaff: false }));
    }
  };

  return (
    <div className=" p-6  ">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Timetable Settings</h1>
        <p className="text-muted-foreground mt-2">
          Manage timetable data, migrations, and synchronizations
        </p>
      </div>

      <Tabs defaultValue="migration" className="space-y-6">
        <TabsList className="grid grid-cols-4 w-full max-w-lg">
          <TabsTrigger value="migration">CSV Migration</TabsTrigger>
          <TabsTrigger value="reset">Reset Data</TabsTrigger>
          <TabsTrigger value="sync">Sync Timetables</TabsTrigger> 
        </TabsList>

        {/* CSV Migration Tab */}
        <TabsContent value="migration">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                CSV Migration
              </CardTitle>
              <CardDescription>
                Upload a CSV file to migrate timetable data to the database
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Important</AlertTitle>
                <AlertDescription>
                  The CSV file must follow the required format. The upload field name must be "file".
                </AlertDescription>
              </Alert>

              <div className="space-y-2">
                <Label htmlFor="csv-upload">Select CSV File</Label>
                <Input
                  id="csv-upload"
                  type="file"
                  accept=".csv"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                />
                {selectedFile && (
                  <p className="text-sm text-muted-foreground">
                    Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(2)} KB)
                  </p>
                )}
              </div>

              <Button
                onClick={handleFileUpload}
                disabled={!selectedFile || isLoading.migrate}
                className="w-full sm:w-auto"
              >
                {isLoading.migrate ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    Migrating...
                  </>
                ) : (
                  <>
                    <Database className="mr-2 h-4 w-4" />
                    Migrate Timetable Data
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reset Data Tab */}
        <TabsContent value="reset">
          <div className="grid gap-6">
            {/* Reset All Departments */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-destructive">
                  <Trash2 className="h-5 w-5" />
                  Reset All Departments
                </CardTitle>
                <CardDescription>
                  This will reset timetable data for ALL departments. Use with caution.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Alert variant="destructive" className="mb-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Warning</AlertTitle>
                  <AlertDescription>
                    This action cannot be undone. All department timetables will be permanently deleted.
                  </AlertDescription>
                </Alert>
                <Button
                  variant="destructive"
                  onClick={handleResetAll}
                  disabled={isLoading.resetAll}
                >
                  {isLoading.resetAll ? (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                      Resetting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="mr-2 h-4 w-4" />
                      Reset All Department Timetables
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Reset Single Department */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <RefreshCw className="h-5 w-5" />
                  Reset Single Department
                </CardTitle>
                <CardDescription>
                  Reset timetable for a specific department only
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="department-code">Department Code</Label>
                  <Input
                    id="department-code"
                    placeholder="Enter department code (e.g., CSE, ECE)"
                    value={departmentCode}
                    onChange={(e) => setDepartmentCode(e.target.value)}
                  />
                </div>
                <Button
                  variant="outline"
                  onClick={handleResetDepartment}
                  disabled={!departmentCode.trim() || isLoading.resetDept}
                >
                  {isLoading.resetDept ? (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                      Resetting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="mr-2 h-4 w-4" />
                      Reset Department Timetable
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Sync Timetables Tab */}
        <TabsContent value="sync">
          <div className="grid gap-6">
            {/* Sync All Staffs */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <RefreshCcw className="h-5 w-5" />
                  Sync All Staff Timetables
                </CardTitle>
                <CardDescription>
                  Synchronize timetable data for all staff members
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={handleSyncAllStaffs}
                  disabled={isLoading.syncAll}
                  className="w-full sm:w-auto"
                >
                  {isLoading.syncAll ? (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                      Syncing All Staffs...
                    </>
                  ) : (
                    <>
                      <RefreshCcw className="mr-2 h-4 w-4" />
                      Sync All Staff Timetables
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Sync Single Staff */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <RefreshCcw className="h-5 w-5" />
                  Sync Individual Staff
                </CardTitle>
                <CardDescription>
                  Synchronize timetable for a specific staff member
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="staff-id">Staff ID</Label>
                  <Input
                    id="staff-id"
                    placeholder="Enter staff ID"
                    value={staffId}
                    onChange={(e) => setStaffId(e.target.value)}
                  />
                </div>
                <Button
                  variant="outline"
                  onClick={handleSyncStaff}
                  disabled={!staffId.trim() || isLoading.syncStaff}
                  className="w-full sm:w-auto"
                >
                  {isLoading.syncStaff ? (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                      Syncing...
                    </>
                  ) : (
                    <>
                      <RefreshCcw className="mr-2 h-4 w-4" />
                      Sync Staff Timetable
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent> 
      </Tabs>
    </div>
  );
};

export default TimetableSettings;