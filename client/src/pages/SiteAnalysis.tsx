import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { trpc } from "@/lib/trpc";
import { MapPin, Leaf, Droplets, Thermometer, Mountain, AlertCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { MapView } from "@/components/Map";

export default function SiteAnalysis() {
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [landType, setLandType] = useState("forest");
  const [projectId, setProjectId] = useState("");
  const [plotName, setPlotName] = useState("");
  const [areaSize, setAreaSize] = useState("");
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number } | null>(null);

  const { data: projects } = trpc.projects.list.useQuery();
  const utils = trpc.useUtils();

  const analyzeMutation = trpc.siteAnalysis.analyze.useMutation({
    onSuccess: (data) => {
      setAnalysisResult(data);
      toast.success("Site analysis complete");
    },
    onError: (error) => {
      toast.error("Analysis failed: " + error.message);
    }
  });

  const createPlotMutation = trpc.plots.create.useMutation({
    onSuccess: () => {
      toast.success("Plot created successfully");
      utils.plots.list.invalidate();
      // Reset form
      setPlotName("");
      setAreaSize("");
      setProjectId("");
    },
    onError: (error) => {
      toast.error("Failed to create plot: " + error.message);
    }
  });

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);

    if (isNaN(lat) || isNaN(lng)) {
      toast.error("Please enter valid coordinates");
      return;
    }

    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      toast.error("Coordinates out of valid range");
      return;
    }

    setMapCenter({ lat, lng });
    analyzeMutation.mutate({
      latitude: lat,
      longitude: lng,
      landType
    });
  };

  const handleCreatePlot = () => {
    if (!projectId) {
      toast.error("Please select a project");
      return;
    }
    if (!plotName.trim()) {
      toast.error("Please enter a plot name");
      return;
    }

    createPlotMutation.mutate({
      projectId: parseInt(projectId),
      name: plotName.trim(),
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      landType,
      areaSize: areaSize ? parseFloat(areaSize) : undefined
    });
  };

  const handleMapClick = (lat: number, lng: number) => {
    setLatitude(lat.toFixed(6));
    setLongitude(lng.toFixed(6));
    setMapCenter({ lat, lng });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Site Analysis</h1>
        <p className="text-muted-foreground mt-2">
          Analyze planting sites to get climate profiles and tree recommendations
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Input Form */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Location & Land Type</CardTitle>
              <CardDescription>
                Enter GPS coordinates or click on the map to select a location
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAnalyze} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="latitude">Latitude</Label>
                    <Input
                      id="latitude"
                      type="number"
                      step="any"
                      placeholder="e.g., 40.7128"
                      value={latitude}
                      onChange={(e) => setLatitude(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="longitude">Longitude</Label>
                    <Input
                      id="longitude"
                      type="number"
                      step="any"
                      placeholder="e.g., -74.0060"
                      value={longitude}
                      onChange={(e) => setLongitude(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="landType">Land Type</Label>
                  <Select value={landType} onValueChange={setLandType}>
                    <SelectTrigger id="landType">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="forest">Forest</SelectItem>
                      <SelectItem value="agricultural">Agricultural</SelectItem>
                      <SelectItem value="grassland">Grassland</SelectItem>
                      <SelectItem value="wetland">Wetland</SelectItem>
                      <SelectItem value="urban">Urban</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button type="submit" className="w-full" disabled={analyzeMutation.isPending}>
                  {analyzeMutation.isPending ? "Analyzing..." : "Analyze Site"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Map */}
          <Card>
            <CardHeader>
              <CardTitle>Location Map</CardTitle>
              <CardDescription>Click on the map to select coordinates</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[400px] rounded-lg overflow-hidden border">
                <MapView
                  onMapReady={(map) => {
                    // Add click listener
                    map.addListener('click', (e: google.maps.MapMouseEvent) => {
                      if (e.latLng) {
                        const lat = e.latLng.lat();
                        const lng = e.latLng.lng();
                        handleMapClick(lat, lng);
                      }
                    });

                    // Add marker if coordinates are set
                    if (mapCenter) {
                      new google.maps.marker.AdvancedMarkerElement({
                        position: mapCenter,
                        map: map,
                        title: "Selected Location"
                      });
                    }
                  }}
                  initialCenter={mapCenter || { lat: 20, lng: 0 }}
                  initialZoom={mapCenter ? 10 : 2}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Results */}
        <div className="space-y-6">
          {analysisResult ? (
            <>
              {/* Climate Profile */}
              <Card>
                <CardHeader>
                  <CardTitle>Climate Profile</CardTitle>
                  <CardDescription>
                    {analysisResult.climateProfile.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-accent rounded-lg">
                    <div className="flex items-center gap-3">
                      <Mountain className="h-5 w-5 text-primary" />
                      <span className="font-medium">Climate Zone</span>
                    </div>
                    <span className="font-semibold text-primary">
                      {analysisResult.climateProfile.climateZone}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-accent rounded-lg">
                    <div className="flex items-center gap-3">
                      <Droplets className="h-5 w-5 text-blue-500" />
                      <span className="font-medium">Rainfall</span>
                    </div>
                    <span className="font-semibold">
                      {analysisResult.climateProfile.rainfall.toFixed(0)} mm/year
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-accent rounded-lg">
                    <div className="flex items-center gap-3">
                      <Thermometer className="h-5 w-5 text-orange-500" />
                      <span className="font-medium">Temperature</span>
                    </div>
                    <span className="font-semibold">
                      {analysisResult.climateProfile.temperature.toFixed(1)}°C avg
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-accent rounded-lg">
                    <div className="flex items-center gap-3">
                      <Mountain className="h-5 w-5 text-amber-600" />
                      <span className="font-medium">Soil Type</span>
                    </div>
                    <span className="font-semibold">
                      {analysisResult.climateProfile.soilType}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Recommendations */}
              <Card>
                <CardHeader>
                  <CardTitle>Recommended Tree Species</CardTitle>
                  <CardDescription>
                    Top 3 species optimized for this climate zone
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {analysisResult.recommendations.map((rec: any, index: number) => (
                    <div key={index} className="border rounded-lg p-4 space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-semibold">{rec.commonName}</h4>
                          <p className="text-sm text-muted-foreground italic">{rec.species}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-primary">
                            {rec.survivalScore}%
                          </div>
                          <div className="text-xs text-muted-foreground">survival</div>
                        </div>
                      </div>
                      
                      <Progress value={rec.survivalScore} className="h-2" />
                      
                      <p className="text-sm">{rec.reasoning}</p>
                      
                      <div className="flex flex-wrap gap-2 pt-2">
                        <span className="px-2 py-1 bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400 text-xs rounded-full">
                          {rec.carbonPotential} kg CO₂/year
                        </span>
                        <span className="px-2 py-1 bg-blue-100 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 text-xs rounded-full">
                          {rec.growthRate} growth
                        </span>
                        <span className="px-2 py-1 bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 text-xs rounded-full">
                          {rec.waterRequirement} water
                        </span>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Risk Alerts */}
              {analysisResult.risks.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Climate Risk Alerts</CardTitle>
                    <CardDescription>Potential challenges for this site</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {analysisResult.risks.map((risk: any, index: number) => (
                      <div
                        key={index}
                        className={`p-4 border-l-4 rounded ${
                          risk.severity === 'critical' ? 'border-l-red-500 bg-red-50 dark:bg-red-950/20' :
                          risk.severity === 'high' ? 'border-l-orange-500 bg-orange-50 dark:bg-orange-950/20' :
                          risk.severity === 'medium' ? 'border-l-yellow-500 bg-yellow-50 dark:bg-yellow-950/20' :
                          'border-l-blue-500 bg-blue-50 dark:bg-blue-950/20'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                          <div>
                            <h4 className="font-semibold text-sm">{risk.title}</h4>
                            <p className="text-sm mt-1">{risk.message}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              {/* Create Plot */}
              <Card>
                <CardHeader>
                  <CardTitle>Create Planting Plot</CardTitle>
                  <CardDescription>
                    Save this location as a plot in your project
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="project">Project *</Label>
                    <Select value={projectId} onValueChange={setProjectId}>
                      <SelectTrigger id="project">
                        <SelectValue placeholder="Select a project" />
                      </SelectTrigger>
                      <SelectContent>
                        {projects?.map(project => (
                          <SelectItem key={project.id} value={project.id.toString()}>
                            {project.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="plotName">Plot Name *</Label>
                    <Input
                      id="plotName"
                      placeholder="e.g., North Field Plot A"
                      value={plotName}
                      onChange={(e) => setPlotName(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="areaSize">Area Size (hectares)</Label>
                    <Input
                      id="areaSize"
                      type="number"
                      step="0.01"
                      placeholder="e.g., 2.5"
                      value={areaSize}
                      onChange={(e) => setAreaSize(e.target.value)}
                    />
                  </div>

                  <Button
                    className="w-full"
                    onClick={handleCreatePlot}
                    disabled={createPlotMutation.isPending}
                  >
                    {createPlotMutation.isPending ? "Creating..." : "Create Plot"}
                  </Button>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card>
              <CardContent className="py-16 text-center">
                <MapPin className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">No Analysis Yet</h3>
                <p className="text-muted-foreground">
                  Enter coordinates and analyze the site to see climate profile and tree recommendations
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
