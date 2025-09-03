import React, { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Upload, Download, FileSpreadsheet, CheckCircle, AlertCircle, ArrowRight, MapPin } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";
import { useCommunityContext } from "@/hooks/use-community-context";

interface CSVPreview {
  headers: string[];
  preview: any[];
  totalRows: number;
}

export default function ImportWizard() {
  const { currentCommunity } = useCommunityContext();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [csvData, setCsvData] = useState("");
  const [preview, setPreview] = useState<CSVPreview | null>(null);
  const [columnMapping, setColumnMapping] = useState<Record<string, string>>({});
  const [importMonth, setImportMonth] = useState<string>("");
  const [importYear, setImportYear] = useState<string>(new Date().getFullYear().toString());

  const disciplineFields = [
    { key: "email", label: "Email/Username", required: true, description: "Column containing member email addresses" },
    { key: "displayName", label: "Display Name", required: false, description: "Column containing member names (alternative to email)" },
    { key: "bibleReading", label: "Bible Reading", required: false, description: "Daily Bible reading tracking data" },
    { key: "fasting", label: "Fasting", required: false, description: "Fasting discipline tracking data" },
    { key: "morningIntimacy", label: "Morning Intimacy", required: false, description: "Morning prayer/devotion tracking" },
    { key: "midnightPrayer", label: "Midnight Prayer", required: false, description: "Midnight prayer tracking data" },
    { key: "meditation", label: "Meditation", required: false, description: "Meditation discipline tracking" },
    { key: "monthlyRetreat", label: "1 Day Monthly Retreat", required: false, description: "Monthly retreat participation tracking" },
    { key: "prayerWalk", label: "Prayer Walk", required: false, description: "Prayer walk discipline tracking" },
    { key: "evangelism", label: "Evangelism", required: false, description: "Evangelism activity tracking" },
    { key: "completionOfNewTestament", label: "Completion of New Testament", required: false, description: "New Testament completion tracking" },
    { key: "silenceHour", label: "1 Hr of Silence", required: false, description: "One hour of silence discipline tracking" }
  ];

  // Preview CSV data
  const previewMutation = useMutation({
    mutationFn: async (data: string) => {
      const res = await apiRequest("POST", "/api/import/csv/preview", { csvData: data });
      return await res.json();
    },
    onSuccess: (data: CSVPreview) => {
      setPreview(data);
      setStep(2);
      toast({
        title: "CSV Parsed Successfully",
        description: `Found ${data.totalRows} rows with ${data.headers.length} columns`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "CSV Parse Failed",
        description: error.message || "Failed to parse CSV data",
        variant: "destructive",
      });
    },
  });

  // Import CSV data
  const importMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/import/csv", {
        csvData,
        columnMapping,
        importMonth,
        importYear
      });
      return await res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/communities", currentCommunity?.id, "daily-log"] });
      setStep(4);
      toast({
        title: "Import Successful",
        description: `Successfully imported ${data.importedCount} records`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Import Failed",
        description: error.message || "Failed to import CSV data",
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const data = e.target?.result as string;
        setCsvData(data);
        previewMutation.mutate(data);
      };
      reader.readAsText(file);
    }
  };

  const handleColumnMapping = (fieldKey: string, columnName: string) => {
    setColumnMapping(prev => {
      const newMapping = { ...prev };
      if (columnName === "__no_mapping__") {
        delete newMapping[fieldKey];
      } else {
        newMapping[fieldKey] = columnName;
      }
      return newMapping;
    });
  };

  const canProceedToImport = () => {
    return columnMapping.email || columnMapping.displayName;
  };

  const renderStep1 = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <FileSpreadsheet className="w-6 h-6 mr-3 text-green-600" />
          Step 1: Upload CSV from Google Sheets
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
          <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">How to Export from Google Sheets:</h4>
          <ol className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
            <li>1. Open your Google Sheets document</li>
            <li>2. Go to File → Download → Comma Separated Values (.csv)</li>
            <li>3. Select the sheet with member accountability data</li>
            <li>4. Upload the downloaded file below</li>
          </ol>
        </div>

        <div className="space-y-4">
          <Label htmlFor="csv-upload">Upload CSV File</Label>
          <Input
            id="csv-upload"
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
            data-testid="input-csv-upload"
          />
        </div>

        <div className="space-y-4">
          <Label htmlFor="csv-paste">Or Paste CSV Data Directly</Label>
          <Textarea
            id="csv-paste"
            placeholder="Paste your CSV data here..."
            value={csvData}
            onChange={(e) => setCsvData(e.target.value)}
            className="min-h-[100px]"
            data-testid="textarea-csv-data"
          />
          {csvData && (
            <Button
              onClick={() => previewMutation.mutate(csvData)}
              disabled={previewMutation.isPending}
              data-testid="button-preview-csv"
            >
              {previewMutation.isPending ? "Processing..." : "Preview CSV"}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );

  const renderStep2 = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <MapPin className="w-6 h-6 mr-3 text-orange-600" />
          Step 2: Map Columns to Disciplines
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {preview && (
          <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg">
            <p className="text-green-800 dark:text-green-200">
              Found {preview.totalRows} rows with {preview.headers.length} columns
            </p>
          </div>
        )}

        <div className="space-y-4">
          <h4 className="font-medium">Map CSV Columns to Waymark Fields:</h4>
          {disciplineFields.map((field) => (
            <div key={field.key} className="grid grid-cols-1 md:grid-cols-2 gap-4 p-3 border rounded-lg">
              <div>
                <Label className="font-medium">
                  {field.label}
                  {field.required && <span className="text-red-500 ml-1">*</span>}
                </Label>
                <p className="text-sm text-muted-foreground mt-1">{field.description}</p>
              </div>
              <Select onValueChange={(value) => handleColumnMapping(field.key, value)}>
                <SelectTrigger data-testid={`select-${field.key}-mapping`}>
                  <SelectValue placeholder="Select column..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__no_mapping__">No mapping</SelectItem>
                  {preview?.headers.map((header) => (
                    <SelectItem key={header} value={header}>
                      {header}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>

        {preview && (
          <div className="space-y-4">
            <h4 className="font-medium">Data Preview:</h4>
            <div className="border rounded-lg overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted">
                  <tr>
                    {preview.headers.map((header) => (
                      <th key={header} className="text-left p-2 border-r">
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {preview.preview.map((row, index) => (
                    <tr key={index} className="border-t">
                      {preview.headers.map((header) => (
                        <td key={header} className="p-2 border-r">
                          {row[header]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="flex justify-between">
          <Button variant="outline" onClick={() => setStep(1)} data-testid="button-back-step1">
            Back
          </Button>
          <Button
            onClick={() => setStep(3)}
            disabled={!canProceedToImport()}
            data-testid="button-proceed-step3"
          >
            Continue to Import Settings
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  const renderStep3 = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <CheckCircle className="w-6 h-6 mr-3 text-blue-600" />
          Step 3: Import Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="import-month">Import Month</Label>
            <Select onValueChange={setImportMonth}>
              <SelectTrigger data-testid="select-import-month">
                <SelectValue placeholder="Select month..." />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 12 }, (_, i) => (
                  <SelectItem key={i + 1} value={(i + 1).toString()}>
                    {new Date(2023, i).toLocaleString('default', { month: 'long' })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="import-year">Import Year</Label>
            <Input
              id="import-year"
              type="number"
              value={importYear}
              onChange={(e) => setImportYear(e.target.value)}
              min="2020"
              max="2030"
              data-testid="input-import-year"
            />
          </div>
        </div>

        <div className="bg-yellow-50 dark:bg-yellow-950 p-4 rounded-lg">
          <h4 className="font-medium text-yellow-900 dark:text-yellow-100 mb-2">Import Summary:</h4>
          <ul className="text-sm text-yellow-800 dark:text-yellow-200 space-y-1">
            <li>• Data will be imported for {importMonth ? new Date(2023, parseInt(importMonth) - 1).toLocaleString('default', { month: 'long' }) : '[Month]'} {importYear}</li>
            <li>• Existing data for this period will be updated</li>
            <li>• {preview?.totalRows || 0} rows will be processed</li>
            <li>• Mapped fields: {Object.values(columnMapping).filter(Boolean).length}</li>
          </ul>
        </div>

        <div className="flex justify-between">
          <Button variant="outline" onClick={() => setStep(2)} data-testid="button-back-step2">
            Back
          </Button>
          <Button
            onClick={() => importMutation.mutate()}
            disabled={!importMonth || importMutation.isPending}
            data-testid="button-start-import"
          >
            {importMutation.isPending ? "Importing..." : "Start Import"}
            <Upload className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  const renderStep4 = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <CheckCircle className="w-6 h-6 mr-3 text-green-600" />
          Import Complete!
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="bg-green-50 dark:bg-green-950 p-6 rounded-lg text-center">
          <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-green-900 dark:text-green-100 mb-2">
            Data Successfully Imported!
          </h3>
          <p className="text-green-800 dark:text-green-200">
            Your Google Sheets data has been migrated to Waymark. Members can now access their historical accountability data.
          </p>
        </div>

        <div className="flex justify-center">
          <Button
            onClick={() => {
              setStep(1);
              setCsvData("");
              setPreview(null);
              setColumnMapping({});
              setImportMonth("");
            }}
            data-testid="button-import-another"
          >
            Import Another File
            <Upload className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Progress Indicator */}
      <div className="flex items-center justify-center space-x-4 mb-8">
        {[1, 2, 3, 4].map((stepNum) => (
          <div key={stepNum} className="flex items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step >= stepNum
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {stepNum}
            </div>
            {stepNum < 4 && (
              <div
                className={`w-16 h-1 ${
                  step > stepNum ? "bg-primary" : "bg-muted"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      {step === 1 && renderStep1()}
      {step === 2 && renderStep2()}
      {step === 3 && renderStep3()}
      {step === 4 && renderStep4()}
    </div>
  );
}