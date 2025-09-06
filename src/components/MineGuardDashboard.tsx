import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/hooks/use-toast';
import { 
  MapPin, 
  Search, 
  Settings, 
  Shield, 
  AlertTriangle, 
  Volume2,
  Moon,
  Sun,
  HardHat,
  Bell,
  Users,
  Gauge
} from 'lucide-react';

interface MineGuardDashboardProps {
  className?: string;
}

interface RiskPrediction {
  probability: number;
  tier: 'LOW' | 'WATCH' | 'WARN' | 'EVAC';
  rationale: string[];
  ring?: { lat: number; lon: number; tier: string }[];
}

const MineGuardDashboard: React.FC<MineGuardDashboardProps> = ({ className }) => {
  const [darkMode, setDarkMode] = useState(true);
  const [workerMode, setWorkerMode] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [currentLocation, setCurrentLocation] = useState<{lat: number, lon: number} | null>(null);
  const [searchValue, setSearchValue] = useState('');
  const [radius, setRadius] = useState([5]);
  const [rain, setRain] = useState([12]);
  const [anomaly, setAnomaly] = useState([0]);
  const [blasting, setBlasting] = useState([0]);
  const [voids, setVoids] = useState([0]);
  const [people, setPeople] = useState([50]);
  const [prediction, setPrediction] = useState<RiskPrediction | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [alerts, setAlerts] = useState<any[]>([]);
  const mapRef = useRef<HTMLDivElement>(null);

  // Load preferences from localStorage
  useEffect(() => {
    const savedDarkMode = localStorage.getItem('mineguard-dark-mode');
    const savedWorkerMode = localStorage.getItem('mineguard-worker-mode');
    const savedSoundEnabled = localStorage.getItem('mineguard-sound-enabled');
    const savedRadius = localStorage.getItem('mineguard-radius');
    const savedPeople = localStorage.getItem('mineguard-people');

    if (savedDarkMode !== null) setDarkMode(JSON.parse(savedDarkMode));
    if (savedWorkerMode !== null) setWorkerMode(JSON.parse(savedWorkerMode));
    if (savedSoundEnabled !== null) setSoundEnabled(JSON.parse(savedSoundEnabled));
    if (savedRadius !== null) setRadius([parseInt(savedRadius)]);
    if (savedPeople !== null) setPeople([parseInt(savedPeople)]);
  }, []);

  // Save preferences to localStorage
  useEffect(() => {
    localStorage.setItem('mineguard-dark-mode', JSON.stringify(darkMode));
    localStorage.setItem('mineguard-worker-mode', JSON.stringify(workerMode));
    localStorage.setItem('mineguard-sound-enabled', JSON.stringify(soundEnabled));
    localStorage.setItem('mineguard-radius', radius[0].toString());
    localStorage.setItem('mineguard-people', people[0].toString());
  }, [darkMode, workerMode, soundEnabled, radius, people]);

  // Apply theme classes
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    
    if (workerMode) {
      root.classList.add('worker-mode');
    } else {
      root.classList.remove('worker-mode');
    }
  }, [darkMode, workerMode]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return; // Don't trigger if typing in input
      
      switch (e.key.toLowerCase()) {
        case 'd':
          setDarkMode(!darkMode);
          break;
        case 'l':
          handleUseLocation();
          break;
        case 'p':
          handlePredict();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [darkMode]);

  const handleUseLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lon: position.coords.longitude
          };
          setCurrentLocation(location);
          localStorage.setItem('mineguard-last-location', JSON.stringify(location));
          toast({
            title: "Location Updated",
            description: `Set to ${location.lat.toFixed(4)}, ${location.lon.toFixed(4)}`,
          });
        },
        (error) => {
          toast({
            title: "Location Error",
            description: "Could not access your location. Please use HTTPS or localhost.",
            variant: "destructive",
          });
        }
      );
    }
  };

  const handlePredict = async () => {
    if (!currentLocation) {
      toast({
        title: "No Location Set",
        description: "Please set a location first using 'Use My Location' or search.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      // Simulate API call - replace with actual endpoint
      const mockPrediction: RiskPrediction = {
        probability: Math.random() * 100,
        tier: ['LOW', 'WATCH', 'WARN', 'EVAC'][Math.floor(Math.random() * 4)] as any,
        rationale: [
          `Location risk assessment for ${currentLocation.lat.toFixed(4)}, ${currentLocation.lon.toFixed(4)}`,
          `Recent rainfall: ${rain[0]}mm in 24h`,
          `Anomaly detection: ${anomaly[0]} incidents`,
          `Blasting activity: ${blasting[0]} recent operations`,
          `People in area: ${people[0]} workers`
        ]
      };
      
      setPrediction(mockPrediction);
      
      if (mockPrediction.tier === 'WARN' || mockPrediction.tier === 'EVAC') {
        if (soundEnabled) {
          // Play siren sound (would be implemented with actual audio)
          console.log('🚨 SIREN ACTIVATED');
        }
        toast({
          title: `${mockPrediction.tier} ALERT`,
          description: `Risk level: ${mockPrediction.probability.toFixed(1)}%`,
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Prediction Failed",
        description: "Could not fetch risk prediction. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'LOW': return 'bg-green-500';
      case 'WATCH': return 'bg-yellow-500';
      case 'WARN': return 'bg-orange-500';
      case 'EVAC': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const handleTestAlert = () => {
    toast({
      title: "Test Alert Sent",
      description: "Emergency alert has been sent to all subscribers.",
    });
  };

  return (
    <div className={`min-h-screen transition-all duration-300 ${workerMode ? 'worker-mode' : ''}`}>
      {/* Emergency Banner */}
      {prediction && (prediction.tier === 'WARN' || prediction.tier === 'EVAC') && (
        <div className={`fixed top-0 left-0 right-0 z-50 p-4 text-center text-white font-bold text-lg pulse-danger ${prediction.tier === 'EVAC' ? 'gradient-danger' : 'bg-orange-500'}`}>
          ⚠️ {prediction.tier} ALERT - RISK LEVEL: {prediction.probability.toFixed(1)}% ⚠️
        </div>
      )}

      {/* Header */}
      <header className="glass fixed top-0 left-0 right-0 z-40 p-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <Shield className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-xl font-bold">Rockfall Innovators</h1>
              <p className="text-sm text-muted-foreground">MineGuard Safety System</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant={workerMode ? "default" : "outline"}
              onClick={() => setWorkerMode(!workerMode)}
              className={workerMode ? "worker-button" : ""}
            >
              <HardHat className="h-4 w-4 mr-2" />
              Worker Mode
            </Button>
            
            <Button
              variant="outline"
              size="icon"
              onClick={() => setDarkMode(!darkMode)}
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            
            <Button
              variant="outline"
              size="icon"
              onClick={() => setSoundEnabled(!soundEnabled)}
            >
              <Volume2 className={`h-4 w-4 ${soundEnabled ? 'text-primary' : 'text-muted-foreground'}`} />
            </Button>
          </div>
        </div>
      </header>

      {/* Control Bar */}
      <div className="glass fixed top-20 left-4 right-4 z-30 p-4 rounded-lg">
        <div className="flex items-center gap-4 max-w-7xl mx-auto">
          <div className="flex-1 flex items-center gap-2">
            <Input
              placeholder="Search location..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className="max-w-xs"
            />
            <Button variant="outline" size="icon">
              <Search className="h-4 w-4" />
            </Button>
          </div>
          
          <Button 
            onClick={handleUseLocation}
            className={workerMode ? "worker-button" : ""}
          >
            <MapPin className="h-4 w-4 mr-2" />
            Use My Location
          </Button>
          
          <Button 
            onClick={handlePredict}
            disabled={isLoading}
            className={workerMode ? "worker-button" : ""}
          >
            <Gauge className="h-4 w-4 mr-2" />
            {isLoading ? "Analyzing..." : "Predict Risk"}
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <main className="pt-36 pb-20 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Map */}
          <div className="lg:col-span-2">
            <Card className="h-[60vh]">
              <CardContent className="p-0 h-full">
                <div 
                  ref={mapRef} 
                  className="w-full h-full rounded-lg bg-muted flex items-center justify-center"
                >
                  <div className="text-center">
                    <MapPin className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">Interactive map will be displayed here</p>
                    {currentLocation && (
                      <p className="text-sm mt-2">
                        Current: {currentLocation.lat.toFixed(4)}, {currentLocation.lon.toFixed(4)}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Controls & Results */}
          <div className="space-y-6">
            
            {/* Risk Parameters */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Risk Parameters
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <label className="text-sm font-medium">Radius (km)</label>
                  <Slider value={radius} onValueChange={setRadius} max={50} min={1} step={1} />
                  <span className="text-xs text-muted-foreground">{radius[0]} km</span>
                </div>
                
                <div>
                  <label className="text-sm font-medium">Rain (24h mm)</label>
                  <Slider value={rain} onValueChange={setRain} max={100} min={0} step={1} />
                  <span className="text-xs text-muted-foreground">{rain[0]} mm</span>
                </div>
                
                <div>
                  <label className="text-sm font-medium">Anomaly Score</label>
                  <Slider value={anomaly} onValueChange={setAnomaly} max={10} min={0} step={1} />
                  <span className="text-xs text-muted-foreground">{anomaly[0]}</span>
                </div>
                
                <div>
                  <label className="text-sm font-medium">Blasting Activity</label>
                  <Slider value={blasting} onValueChange={setBlasting} max={10} min={0} step={1} />
                  <span className="text-xs text-muted-foreground">{blasting[0]}</span>
                </div>
                
                <div>
                  <label className="text-sm font-medium">People in Area</label>
                  <Slider value={people} onValueChange={setPeople} max={500} min={0} step={10} />
                  <span className="text-xs text-muted-foreground">{people[0]} workers</span>
                </div>
              </CardContent>
            </Card>

            {/* Risk Prediction Results */}
            {prediction && (
              <Card className="slide-up">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5" />
                    Risk Assessment
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center mb-4">
                    <div className="text-4xl font-bold mb-2">
                      {prediction.probability.toFixed(1)}%
                    </div>
                    <Badge className={`${getTierColor(prediction.tier)} text-white`}>
                      {prediction.tier}
                    </Badge>
                  </div>
                  
                  <div className="space-y-2">
                    <h4 className="font-medium">Analysis:</h4>
                    {prediction.rationale.map((reason, index) => (
                      <p key={index} className="text-sm text-muted-foreground">
                        • {reason}
                      </p>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Alert Management */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Alerts
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button 
                  onClick={handleTestAlert}
                  className={`w-full ${workerMode ? "worker-button" : ""}`}
                  variant="outline"
                >
                  Send Test Alert
                </Button>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Subscribe Email:</label>
                  <div className="flex gap-2">
                    <Input placeholder="email@company.com" className="flex-1" />
                    <Button size="sm">Subscribe</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Worker Mode Bottom Bar */}
      {workerMode && (
        <div className="fixed bottom-0 left-0 right-0 z-40 glass p-4">
          <div className="flex justify-center gap-4 max-w-3xl mx-auto">
            <Button 
              onClick={handlePredict}
              className="worker-button flex-1"
              disabled={isLoading}
            >
              <Gauge className="h-6 w-6 mr-2" />
              {isLoading ? "Analyzing..." : "Predict Risk"}
            </Button>
            
            <Button 
              onClick={handleTestAlert}
              className="worker-button flex-1"
              variant="outline"
            >
              <Bell className="h-6 w-6 mr-2" />
              Test Siren
            </Button>
            
            <Button 
              className="worker-button flex-1"
              variant="outline"
            >
              <Users className="h-6 w-6 mr-2" />
              Evacuation
            </Button>
          </div>
        </div>
      )}

      {/* Keyboard Shortcuts Helper */}
      <div className="fixed bottom-4 left-4 text-xs text-muted-foreground">
        <p>Shortcuts: D (theme) • L (location) • P (predict)</p>
      </div>
    </div>
  );
};

export default MineGuardDashboard;