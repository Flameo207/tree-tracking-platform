import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Camera, Leaf, Upload } from "lucide-react";
import { useState, useRef } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";

export default function TreeRegistration() {
  const [, setLocation] = useLocation();
  const [projectId, setProjectId] = useState("");
  const [plotId, setPlotId] = useState("");
  const [species, setSpecies] = useState("");
  const [commonName, setCommonName] = useState("");
  const [plantedDate, setPlantedDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState("");
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoData, setPhotoData] = useState<{ base64: string; mimeType: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: projects } = trpc.projects.list.useQuery();
  const { data: plots, isLoading: plotsLoading } = trpc.plots.list.useQuery(
    { projectId: parseInt(projectId) },
    { enabled: !!projectId }
  );
  const { data: recommendations } = trpc.siteAnalysis.getRecommendations.useQuery(
    { plotId: parseInt(plotId) },
    { enabled: !!plotId }
  );

  const utils = trpc.useUtils();
  const registerMutation = trpc.trees.register.useMutation({
    onSuccess: () => {
      toast.success("Tree registered successfully");
      utils.trees.list.invalidate();
      utils.projects.getStats.invalidate();
      // Reset form
      setSpecies("");
      setCommonName("");
      setNotes("");
      setPhotoPreview(null);
      setPhotoData(null);
      setPlantedDate(new Date().toISOString().split('T')[0]);
    },
    onError: (error) => {
      toast.error("Failed to register tree: " + error.message);
    }
  });

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Photo must be less than 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      const base64Data = base64.split(',')[1];
      setPhotoPreview(base64);
      setPhotoData({
        base64: base64Data,
        mimeType: file.type
      });
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!plotId) {
      toast.error("Please select a plot");
      return;
    }
    if (!species.trim()) {
      toast.error("Please enter species name");
      return;
    }

    registerMutation.mutate({
      plotId: parseInt(plotId),
      species: species.trim(),
      commonName: commonName.trim() || undefined,
      plantedDate: new Date(plantedDate),
      photoBase64: photoData?.base64,
      photoMimeType: photoData?.mimeType,
      notes: notes.trim() || undefined
    });
  };

  const handleRecommendationSelect = (rec: any) => {
    setSpecies(rec.species);
    setCommonName(rec.commonName);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Register Tree</h1>
        <p className="text-muted-foreground mt-2">
          Record a newly planted tree with photo and details
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Tree Information</CardTitle>
              <CardDescription>
                Enter details about the tree you're planting
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Project & Plot Selection */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="project">Project *</Label>
                    <Select value={projectId} onValueChange={setProjectId}>
                      <SelectTrigger id="project">
                        <SelectValue placeholder="Select project" />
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
                    <Label htmlFor="plot">Plot *</Label>
                    <Select value={plotId} onValueChange={setPlotId} disabled={!projectId}>
                      <SelectTrigger id="plot">
                        <SelectValue placeholder={projectId ? "Select plot" : "Select project first"} />
                      </SelectTrigger>
                      <SelectContent>
                        {plotsLoading ? (
                          <SelectItem value="loading" disabled>Loading plots...</SelectItem>
                        ) : plots?.map(plot => (
                          <SelectItem key={plot.id} value={plot.id.toString()}>
                            {plot.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Species Information */}
                <div className="space-y-2">
                  <Label htmlFor="species">Scientific Name *</Label>
                  <Input
                    id="species"
                    placeholder="e.g., Quercus robur"
                    value={species}
                    onChange={(e) => setSpecies(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="commonName">Common Name</Label>
                  <Input
                    id="commonName"
                    placeholder="e.g., English Oak"
                    value={commonName}
                    onChange={(e) => setCommonName(e.target.value)}
                  />
                </div>

                {/* Planted Date */}
                <div className="space-y-2">
                  <Label htmlFor="plantedDate">Planted Date *</Label>
                  <Input
                    id="plantedDate"
                    type="date"
                    value={plantedDate}
                    onChange={(e) => setPlantedDate(e.target.value)}
                    required
                  />
                </div>

                {/* Photo Upload */}
                <div className="space-y-2">
                  <Label>Tree Photo</Label>
                  <div className="border-2 border-dashed rounded-lg p-6">
                    {photoPreview ? (
                      <div className="space-y-4">
                        <img
                          src={photoPreview}
                          alt="Tree preview"
                          className="w-full h-64 object-cover rounded-lg"
                        />
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => fileInputRef.current?.click()}
                          >
                            <Upload className="h-4 w-4 mr-2" />
                            Change Photo
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setPhotoPreview(null);
                              setPhotoData(null);
                            }}
                          >
                            Remove
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center">
                        <Camera className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <p className="text-sm text-muted-foreground mb-4">
                          Upload a photo of your tree (optional)
                        </p>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          Select Photo
                        </Button>
                      </div>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handlePhotoSelect}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Maximum file size: 5MB. Supported formats: JPG, PNG, WebP
                  </p>
                </div>

                {/* Notes */}
                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    placeholder="Additional observations or notes about this tree..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                  />
                </div>

                {/* Submit Button */}
                <Button type="submit" className="w-full" disabled={registerMutation.isPending}>
                  {registerMutation.isPending ? "Registering..." : "Register Tree"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Recommendations Sidebar */}
        <div className="space-y-6">
          {plotId && recommendations && recommendations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Recommended Species</CardTitle>
                <CardDescription>
                  For this plot's climate zone
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {recommendations.map((rec) => (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => handleRecommendationSelect(rec)}
                    className="w-full text-left p-3 border rounded-lg hover:bg-accent transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-semibold text-sm">{rec.commonName}</h4>
                        <p className="text-xs text-muted-foreground italic">{rec.species}</p>
                      </div>
                      <span className="text-lg font-bold text-primary ml-2">
                        {Number(rec.survivalScore).toFixed(0)}%
                      </span>
                    </div>
                  </button>
                ))}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Registration Tips</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex gap-3">
                <Leaf className="h-5 w-5 text-primary flex-shrink-0" />
                <div>
                  <p className="font-medium">Use scientific names</p>
                  <p className="text-muted-foreground text-xs">
                    Scientific names ensure accurate tracking and analysis
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <Camera className="h-5 w-5 text-primary flex-shrink-0" />
                <div>
                  <p className="font-medium">Take clear photos</p>
                  <p className="text-muted-foreground text-xs">
                    Photos help monitor growth and identify issues over time
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <Upload className="h-5 w-5 text-primary flex-shrink-0" />
                <div>
                  <p className="font-medium">Record planting date</p>
                  <p className="text-muted-foreground text-xs">
                    Accurate dates enable better survival rate tracking
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
