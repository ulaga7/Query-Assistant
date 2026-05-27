import { useState } from "react";
import { Database, Play, Terminal, Code, Info, Settings, Search, Layout, Database as DbIcon, Table as TableIcon, Sparkles, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { motion, AnimatePresence } from "motion/react";
import { generateSQL } from "./lib/model";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface SchemaItem {
  table_name: string;
  column_name: string;
  data_type: string;
}

interface ConnectionDetails {
  type: "postgres" | "mysql" | "sqlite";
  host?: string;
  port?: string;
  user?: string;
  password?: string;
  database?: string;
  sqlitePath?: string;
}

export default function App() {
  const [connection, setConnection] = useState<ConnectionDetails>({
    type: "sqlite",
    sqlitePath: ":memory:",
  });
  const [isConnected, setIsConnected] = useState(false);
  const [schema, setSchema] = useState<SchemaItem[]>([]);
  const [selectedTables, setSelectedTables] = useState<Set<string>>(new Set());
  const [naturalLanguage, setNaturalLanguage] = useState("");
  const [generatedSql, setGeneratedSql] = useState("");
  const [queryResults, setQueryResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("connect");

  const handleConnect = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/db/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(connection),
      });
      const data = await response.json();
      if (data.success) {
        setSchema(data.schema);
        setIsConnected(true);
        setActiveTab("builder");
        toast.success("Connected successfully!");
      } else {
        toast.error(`Connection failed: ${data.error}`);
      }
    } catch (error) {
      toast.error("An error occurred while connecting.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateSql = async () => {
    if (!naturalLanguage) return;
    setIsLoading(true);
    try {
      // Filter schema based on selected tables
      const contextSchema = selectedTables.size > 0 
        ? schema.filter(item => selectedTables.has(item.table_name))
        : [];

      if(!contextSchema){
        toast.info("Tables Needed", {
          description: "Please select tables in the sidebar to give the AI context."
        });
      }  
        
      const sql = await generateSQL(naturalLanguage, contextSchema);
      
      if (sql.startsWith("INVALID_CONTEXT:")) {
        toast.error("Query Context Error", {
          description: "The request refers to tables outside your selection or is invalid."
        });
        setGeneratedSql("");
      } else if (sql.startsWith("PLEASE_SELECT:")) {
        toast.info("Tables Needed", {
          description: "Please select tables in the sidebar to give the AI context."
        });
        setGeneratedSql("");
      } else {
        setGeneratedSql(sql);
        toast.success("SQL generated!");
      }
    } catch (error) {
      toast.error("Failed to generate SQL.");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleTableSelection = (tableName: string) => {
    const newSelection = new Set(selectedTables);
    if (newSelection.has(tableName)) {
      newSelection.delete(tableName);
    } else {
      newSelection.add(tableName);
    }
    setSelectedTables(newSelection);
  };

  const selectAllTables = () => {
    const allTables = new Set(Object.keys(groupedSchema));
    setSelectedTables(allTables);
  };

  const deselectAllTables = () => {
    setSelectedTables(new Set());
  };

  const handleExecuteQuery = async () => {
    if (!generatedSql) return;
    setIsLoading(true);
    try {
      const response = await fetch("/api/db/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...connection, sql: generatedSql }),
      });
      const data = await response.json();
      if (data.success) {
        setQueryResults(data.results);
        toast.success("Query executed successfully!");
      } else {
        toast.error(`Query failed: ${data.error}`);
      }
    } catch (error) {
      toast.error("An error occurred while executing the query.");
    } finally {
      setIsLoading(false);
    }
  };

  const groupedSchema = schema.reduce((acc: any, item) => {
    if (!acc[item.table_name]) acc[item.table_name] = [];
    acc[item.table_name].push(item);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans">
      <header className="border-b border-[#E5E5E5] bg-white px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-[#1A1A1A] p-2 rounded-lg">
            <Sparkles className="text-white w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">Mendix SchemaAware AI</h1>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Dissertation Prototype</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant={isConnected ? "default" : "secondary"} className={isConnected ? "bg-green-100 text-green-700 border-green-200" : ""}>
            {isConnected ? "Connected" : "Disconnected"}
          </Badge>
          <Button variant="ghost" size="icon">
            <Settings className="w-5 h-5 text-gray-400" />
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar: Schema Browser */}
        <div className="lg:col-span-3 space-y-6">
          <Card className="border-[#E5E5E5] shadow-none overflow-hidden">
            <CardHeader className="bg-gray-50/50 py-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <DbIcon className="w-4 h-4" /> Schema Browser
                </CardTitle>
                {isConnected && (
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={selectAllTables} title="Select All">
                      <Layout className="w-3 h-3" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={deselectAllTables} title="Deselect All">
                      <AlertCircle className="w-3 h-3" />
                    </Button>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[calc(100vh-250px)]">
                {isConnected ? (
                  <Accordion type="multiple" className="w-full">
                    {Object.keys(groupedSchema).map((tableName) => (
                      <AccordionItem value={tableName} key={tableName} className="border-none">
                        <div className="flex items-center px-4 hover:bg-gray-50 group">
                          <input
                            type="checkbox"
                            checked={selectedTables.has(tableName)}
                            onChange={() => toggleTableSelection(tableName)}
                            className="mr-2 h-3.5 w-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            onClick={(e) => e.stopPropagation()}
                          />
                          <AccordionTrigger className="py-2 hover:no-underline text-sm font-medium flex-1">
                            <div className="flex items-center gap-2">
                              <TableIcon className="w-3.5 h-3.5 text-blue-500" />
                              {tableName}
                            </div>
                          </AccordionTrigger>
                        </div>
                        <AccordionContent className="px-10 pb-2 space-y-1">
                          {groupedSchema[tableName].map((col: SchemaItem) => (
                            <div key={col.column_name} className="flex items-center justify-between text-xs py-1">
                              <span className="text-gray-600">{col.column_name}</span>
                              <span className="text-gray-400 font-mono">{col.data_type}</span>
                            </div>
                          ))}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                ) : (
                  <div className="p-8 text-center space-y-3">
                    <div className="bg-gray-100 w-10 h-10 rounded-full flex items-center justify-center mx-auto">
                      <Search className="w-5 h-5 text-gray-400" />
                    </div>
                    <p className="text-xs text-gray-500">Connect to a database to view its schema.</p>
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-9 space-y-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 max-w-[400px] mb-6 bg-gray-100/50 p-1">
              <TabsTrigger value="connect" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">
                <Database className="w-4 h-4 mr-2" /> Connection
              </TabsTrigger>
              <TabsTrigger value="builder" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">
                <Sparkles className="w-4 h-4 mr-2" /> AI Assistant
              </TabsTrigger>
            </TabsList>

            <TabsContent value="connect" className="mt-0">
              <Card className="border-[#E5E5E5] shadow-none">
                <CardHeader>
                  <CardTitle>Database Connection</CardTitle>
                  <CardDescription>Configure your external database connection details.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label>Database Type</Label>
                      <div className="flex gap-2">
                        {["postgres", "mysql", "sqlite"].map((t) => (
                          <Button
                            key={t}
                            variant={connection.type === t ? "default" : "outline"}
                            className="flex-1 capitalize"
                            onClick={() => setConnection({ ...connection, type: t as any })}
                          >
                            {t}
                          </Button>
                        ))}
                      </div>
                    </div>
                    {connection.type !== "sqlite" ? (
                      <>
                        <div className="space-y-2">
                          <Label htmlFor="host">Host</Label>
                          <Input id="host" placeholder="localhost" value={connection.host} onChange={(e) => setConnection({ ...connection, host: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="port">Port</Label>
                          <Input id="port" placeholder="5432" value={connection.port} onChange={(e) => setConnection({ ...connection, port: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="user">User</Label>
                          <Input id="user" placeholder="postgres" value={connection.user} onChange={(e) => setConnection({ ...connection, user: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="password">Password</Label>
                          <Input id="password" type="password" value={connection.password} onChange={(e) => setConnection({ ...connection, password: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="database">Database Name</Label>
                          <Input id="database" placeholder="my_db" value={connection.database} onChange={(e) => setConnection({ ...connection, database: e.target.value })} />
                        </div>
                      </>
                    ) : (
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="sqlitePath">SQLite File Path (leave empty for in-memory demo)</Label>
                        <Input id="sqlitePath" placeholder=":memory:" value={connection.sqlitePath} onChange={(e) => setConnection({ ...connection, sqlitePath: e.target.value })} />
                        <p className="text-[10px] text-gray-400 mt-1 italic">
                          * In-memory mode will seed a sample schema with 'employees' and 'departments' tables for demonstration.
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
                <CardFooter className="bg-gray-50/50 border-t border-[#E5E5E5] py-4">
                  <Button onClick={handleConnect} disabled={isLoading} className="w-full md:w-auto">
                    {isLoading ? "Connecting..." : "Establish Connection"}
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>

            <TabsContent value="builder" className="mt-0 space-y-6">
              <Card className="border-[#E5E5E5] shadow-none">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-blue-500" /> AI Query Assistant
                      </CardTitle>
                      <CardDescription>Describe what you want to find in natural language.</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {selectedTables.size > 0 && (
                    <div className="flex flex-wrap gap-2 mb-2 p-3 bg-blue-50/50 rounded-lg border border-blue-100">
                      <span className="text-xs font-semibold text-blue-700 uppercase tracking-wider w-full mb-1 flex items-center gap-1">
                        <Info className="w-3 h-3" /> Context: {selectedTables.size} table(s) selected
                      </span>
                      {Array.from(selectedTables).map((table: string) => (
                        <Badge key={table} variant="secondary" className="bg-white border-blue-200 text-blue-700 text-[10px]">
                          {table}
                          <button 
                            className="ml-1 hover:text-red-500" 
                            onClick={() => toggleTableSelection(table)}
                          >
                            ×
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                  <div className="relative">
                    <Input
                      placeholder="e.g., Show me all employees in the Engineering department with salary > 70000"
                      className="pr-24 py-6 text-base"
                      value={naturalLanguage}
                      onChange={(e) => setNaturalLanguage(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleGenerateSql()}
                    />
                    <Button 
                      className="absolute right-1.5 top-1.5 h-9" 
                      onClick={handleGenerateSql}
                      disabled={isLoading || !isConnected}
                    >
                      {isLoading ? "Thinking..." : "Generate SQL"}
                    </Button>
                  </div>

                  <AnimatePresence>
                    {generatedSql && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                            <Code className="w-3 h-3" /> Generated SQL
                          </Label>
                          <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => setGeneratedSql("")}>Clear</Button>
                        </div>
                        <div className="relative group">
                          <textarea
                            className="w-full h-32 p-4 font-mono text-sm bg-gray-900 text-gray-100 rounded-lg border-none focus:ring-2 focus:ring-blue-500 resize-none"
                            value={generatedSql}
                            onChange={(e) => setGeneratedSql(e.target.value)}
                          />
                          <Button 
                            size="sm" 
                            className="absolute bottom-3 right-3 bg-blue-600 hover:bg-blue-700"
                            onClick={handleExecuteQuery}
                            disabled={isLoading}
                          >
                            <Play className="w-3.5 h-3.5 mr-2" /> Run Query
                          </Button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </CardContent>
              </Card>

              {queryResults.length > 0 && (
                <Card className="border-[#E5E5E5] shadow-none overflow-hidden">
                  <CardHeader className="bg-gray-50/50 py-3 border-b border-[#E5E5E5]">
                    <CardTitle className="text-sm font-semibold flex items-center gap-2">
                      <Terminal className="w-4 h-4" /> Query Results
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <ScrollArea className="max-h-[400px]">
                      <Table>
                        <TableHeader className="bg-gray-50 sticky top-0">
                          <TableRow>
                            {Object.keys(queryResults[0]).map((key) => (
                              <TableHead key={key} className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                                {key}
                              </TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {queryResults.map((row, i) => (
                            <TableRow key={i} className="hover:bg-gray-50 transition-colors">
                              {Object.values(row).map((val: any, j) => (
                                <TableCell key={j} className="px-4 py-2 text-sm text-gray-600">
                                  {val?.toString() || "NULL"}
                                </TableCell>
                              ))}
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </ScrollArea>
                  </CardContent>
                  <CardFooter className="py-2 px-4 bg-gray-50/50 border-t border-[#E5E5E5]">
                    <p className="text-[10px] text-gray-400 font-medium uppercase tracking-widest">
                      {queryResults.length} rows returned
                    </p>
                  </CardFooter>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <footer className="max-w-7xl mx-auto p-6 mt-12 border-t border-[#E5E5E5]">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <p className="text-sm font-semibold">AI-Driven Schema Aware Query Generation</p>
            <p className="text-xs text-gray-500">BITS Pilani Dissertation Project Prototype - Feb 2026</p>
          </div>
          {/* <div className="flex gap-6">
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <Info className="w-3 h-3" />
              <span>Context-Aware Prompting</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <AlertCircle className="w-3 h-3" />
              <span>Read-Only Enforcement</span>
            </div>
          </div> */}
        </div>
      </footer>
<Toaster position="bottom-right" richColors />
    </div>
  );
}
