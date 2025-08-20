'use client';

import { useState } from 'react';
import { MapPin, Check, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { clsx } from 'clsx';

interface DepotOption {
  id: string;
  name: string;
  location?: string;
}

const DEPOT_OPTIONS: DepotOption[] = [
  { id: 'all', name: 'All Depots', location: 'System wide' },
  { id: '1', name: 'Chhatarpur Depot', location: 'Chhatarpur' },
  { id: '2', name: 'Nagar Untari Depot', location: 'Nagar Untari' },
];

interface DepotSelectorProps {
  selectedDepotId?: string;
  onDepotChange: (depotId: string) => void;
  className?: string;
}

export function DepotSelector({
  selectedDepotId = 'all',
  onDepotChange,
  className
}: DepotSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const selectedDepot = DEPOT_OPTIONS.find(depot => depot.id === selectedDepotId);
  
  const filteredDepots = DEPOT_OPTIONS.filter(depot =>
    depot.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    depot.location?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDepotSelect = (depotId: string) => {
    onDepotChange(depotId);
    setIsOpen(false);
    setSearchTerm('');
  };

  return (
    <div className={clsx('relative', className)}>
      <div className="flex items-center space-x-2 mb-2">
        <MapPin className="h-4 w-4 text-muted-foreground" />
        <label className="text-xs font-medium text-muted-foreground">
          Depot
        </label>
      </div>

      {/* Dropdown Trigger */}
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full justify-between text-left"
      >
        <div className="flex flex-col items-start">
          <span className="text-sm font-medium">
            {selectedDepot?.name || 'Select Depot'}
          </span>
          {selectedDepot?.location && (
            <span className="text-xs text-muted-foreground">
              {selectedDepot.location}
            </span>
          )}
        </div>
        <ChevronDown className={clsx(
          'h-4 w-4 transition-transform',
          isOpen && 'transform rotate-180'
        )} />
      </Button>

      {/* Dropdown Menu */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          
          {/* Menu */}
          <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-lg shadow-lg z-20">
            {/* Search Input */}
            <div className="p-3 border-b border-border">
              <input
                type="text"
                placeholder="Search depots..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                autoFocus
              />
            </div>

            {/* Depot Options */}
            <div className="max-h-48 overflow-y-auto">
              {filteredDepots.length === 0 ? (
                <div className="p-3 text-sm text-muted-foreground text-center">
                  No depots found
                </div>
              ) : (
                filteredDepots.map((depot) => (
                  <button
                    key={depot.id}
                    onClick={() => handleDepotSelect(depot.id)}
                    className={clsx(
                      'w-full px-3 py-2 text-left hover:bg-muted/50 transition-colors flex items-center justify-between',
                      selectedDepotId === depot.id && 'bg-primary/10 text-primary'
                    )}
                  >
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">
                        {depot.name}
                      </span>
                      {depot.location && (
                        <span className="text-xs text-muted-foreground">
                          {depot.location}
                        </span>
                      )}
                    </div>
                    {selectedDepotId === depot.id && (
                      <Check className="h-4 w-4" />
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}