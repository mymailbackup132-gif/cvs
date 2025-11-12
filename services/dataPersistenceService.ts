import type { ResumeData } from '../types';

export interface ResumeMetadata {
  id: string;
  version: number;
  createdAt: Date;
  lastModified: Date;
  lastSaved: Date;
  wordCount: number;
  estimatedPages: number;
  completionPercentage: number;
  checksum: string;
}

export interface StoredResumeData {
  data: ResumeData;
  metadata: ResumeMetadata;
}

export interface BackupEntry {
  id: string;
  timestamp: Date;
  data: ResumeData;
  metadata: ResumeMetadata;
  reason: 'auto' | 'manual' | 'crash_recovery';
}

export interface DataMigration {
  fromVersion: number;
  toVersion: number;
  migrate: (data: any) => ResumeData;
}

class DataPersistenceService {
  private static instance: DataPersistenceService;
  private readonly STORAGE_KEY = 'cvscriptly_resume_data';
  private readonly BACKUP_KEY = 'cvscriptly_resume_backups';
  private readonly METADATA_KEY = 'cvscriptly_resume_metadata';
  private readonly CURRENT_VERSION = 1;
  private readonly MAX_BACKUPS = 10;
  private readonly AUTO_SAVE_DEBOUNCE = 2000; // 2 seconds
  
  private autoSaveTimer: NodeJS.Timeout | null = null;
  private migrations: DataMigration[] = [];

  private constructor() {
    this.initializeMigrations();
    this.setupCrashRecovery();
  }

  public static getInstance(): DataPersistenceService {
    if (!DataPersistenceService.instance) {
      DataPersistenceService.instance = new DataPersistenceService();
    }
    return DataPersistenceService.instance;
  }

  private initializeMigrations(): void {
    // Add future migrations here
    // Example:
    // this.migrations.push({
    //   fromVersion: 1,
    //   toVersion: 2,
    //   migrate: (data) => {
    //     // Migration logic
    //     return data;
    //   }
    // });
  }

  private setupCrashRecovery(): void {
    // Set up beforeunload event to save data before page closes
    window.addEventListener('beforeunload', () => {
      this.markForCrashRecovery();
    });

    // Check for crash recovery on initialization
    this.checkForCrashRecovery();
  }

  private markForCrashRecovery(): void {
    const currentData = this.loadResumeData();
    if (currentData) {
      localStorage.setItem('cvscriptly_crash_recovery', JSON.stringify({
        timestamp: new Date().toISOString(),
        data: currentData
      }));
    }
  }

  private checkForCrashRecovery(): void {
    const crashData = localStorage.getItem('cvscriptly_crash_recovery');
    if (crashData) {
      try {
        const { timestamp, data } = JSON.parse(crashData);
        const crashTime = new Date(timestamp);
        const timeDiff = Date.now() - crashTime.getTime();
        
        // If crash was within last 5 minutes, offer recovery
        if (timeDiff < 5 * 60 * 1000) {
          this.createBackup(data.data, data.metadata, 'crash_recovery');
        }
        
        localStorage.removeItem('cvscriptly_crash_recovery');
      } catch (error) {
        console.warn('Failed to process crash recovery data:', error);
        localStorage.removeItem('cvscriptly_crash_recovery');
      }
    }
  }

  private generateChecksum(data: ResumeData): string {
    // Simple checksum for data integrity verification
    return btoa(JSON.stringify(data)).slice(0, 16);
  }

  private calculateWordCount(data: ResumeData): number {
    let wordCount = 0;
    
    // Count words in summary
    if (data.summary) {
      wordCount += data.summary.split(/\s+/).filter(word => word.length > 0).length;
    }
    
    // Count words in experience highlights
    data.experience.forEach(exp => {
      exp.highlights.forEach(highlight => {
        wordCount += highlight.split(/\s+/).filter(word => word.length > 0).length;
      });
    });
    
    // Count words in projects
    data.projects.forEach(project => {
      if (project.description) {
        wordCount += project.description.split(/\s+/).filter(word => word.length > 0).length;
      }
    });
    
    // Count words in custom sections
    data.customSections.forEach(section => {
      section.content.forEach(content => {
        wordCount += content.split(/\s+/).filter(word => word.length > 0).length;
      });
    });
    
    return wordCount;
  }

  private calculateCompletionPercentage(data: ResumeData): number {
    let completedFields = 0;
    let totalFields = 0;
    
    // Personal details (5 required fields)
    const personalFields = ['name', 'email', 'phone', 'location'];
    personalFields.forEach(field => {
      totalFields++;
      if (data.personalDetails[field as keyof typeof data.personalDetails]) {
        completedFields++;
      }
    });
    
    // Summary
    totalFields++;
    if (data.summary && data.summary.trim()) {
      completedFields++;
    }
    
    // Experience (at least one with highlights)
    totalFields++;
    if (data.experience.length > 0 && data.experience.some(exp => exp.highlights.length > 0)) {
      completedFields++;
    }
    
    // Education (at least one)
    totalFields++;
    if (data.education.length > 0) {
      completedFields++;
    }
    
    // Skills (at least one category)
    totalFields++;
    if (data.skills.length > 0) {
      completedFields++;
    }
    
    return Math.round((completedFields / totalFields) * 100);
  }

  private createMetadata(data: ResumeData, existingMetadata?: ResumeMetadata): ResumeMetadata {
    const now = new Date();
    const wordCount = this.calculateWordCount(data);
    const completionPercentage = this.calculateCompletionPercentage(data);
    const checksum = this.generateChecksum(data);
    
    return {
      id: existingMetadata?.id || this.generateId(),
      version: this.CURRENT_VERSION,
      createdAt: existingMetadata?.createdAt || now,
      lastModified: now,
      lastSaved: now,
      wordCount,
      estimatedPages: Math.max(1, Math.ceil(wordCount / 250)), // Rough estimate
      completionPercentage,
      checksum
    };
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  private migrateData(data: any, fromVersion: number): ResumeData {
    let migratedData = data;
    
    for (const migration of this.migrations) {
      if (migration.fromVersion === fromVersion) {
        migratedData = migration.migrate(migratedData);
        fromVersion = migration.toVersion;
      }
    }
    
    return migratedData;
  }

  public saveResumeData(data: ResumeData, metadata?: ResumeMetadata): void {
    try {
      const updatedMetadata = this.createMetadata(data, metadata);
      const storedData: StoredResumeData = {
        data,
        metadata: updatedMetadata
      };
      
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(storedData));
      
      // Also save metadata separately for quick access
      localStorage.setItem(this.METADATA_KEY, JSON.stringify(updatedMetadata));
      
      console.log('Resume data saved successfully');
    } catch (error) {
      console.error('Failed to save resume data:', error);
      throw new Error('Failed to save resume data to local storage');
    }
  }

  public loadResumeData(): StoredResumeData | null {
    try {
      const storedData = localStorage.getItem(this.STORAGE_KEY);
      if (!storedData) {
        return null;
      }
      
      const parsed: StoredResumeData = JSON.parse(storedData);
      
      // Check if migration is needed
      if (parsed.metadata.version < this.CURRENT_VERSION) {
        const migratedData = this.migrateData(parsed.data, parsed.metadata.version);
        const updatedMetadata = this.createMetadata(migratedData, parsed.metadata);
        
        const migratedStoredData: StoredResumeData = {
          data: migratedData,
          metadata: updatedMetadata
        };
        
        // Save migrated data
        this.saveResumeData(migratedData, updatedMetadata);
        
        return migratedStoredData;
      }
      
      // Verify data integrity
      const expectedChecksum = this.generateChecksum(parsed.data);
      if (parsed.metadata.checksum !== expectedChecksum) {
        console.warn('Data integrity check failed, data may be corrupted');
        // Still return the data but log the warning
      }
      
      return parsed;
    } catch (error) {
      console.error('Failed to load resume data:', error);
      return null;
    }
  }

  public autoSave(data: ResumeData, metadata?: ResumeMetadata): void {
    // Clear existing timer
    if (this.autoSaveTimer) {
      clearTimeout(this.autoSaveTimer);
    }
    
    // Set new timer for debounced save
    this.autoSaveTimer = setTimeout(() => {
      this.saveResumeData(data, metadata);
    }, this.AUTO_SAVE_DEBOUNCE);
  }

  public createBackup(data: ResumeData, metadata: ResumeMetadata, reason: BackupEntry['reason'] = 'manual'): void {
    try {
      const backups = this.getBackups();
      
      const backup: BackupEntry = {
        id: this.generateId(),
        timestamp: new Date(),
        data,
        metadata,
        reason
      };
      
      backups.unshift(backup);
      
      // Keep only the most recent backups
      if (backups.length > this.MAX_BACKUPS) {
        backups.splice(this.MAX_BACKUPS);
      }
      
      localStorage.setItem(this.BACKUP_KEY, JSON.stringify(backups));
      
      console.log(`Backup created (${reason}):`, backup.id);
    } catch (error) {
      console.error('Failed to create backup:', error);
    }
  }

  public getBackups(): BackupEntry[] {
    try {
      const backupsData = localStorage.getItem(this.BACKUP_KEY);
      if (!backupsData) {
        return [];
      }
      
      const backups: BackupEntry[] = JSON.parse(backupsData);
      
      // Convert timestamp strings back to Date objects
      return backups.map(backup => ({
        ...backup,
        timestamp: new Date(backup.timestamp)
      }));
    } catch (error) {
      console.error('Failed to load backups:', error);
      return [];
    }
  }

  public restoreFromBackup(backupId: string): StoredResumeData | null {
    try {
      const backups = this.getBackups();
      const backup = backups.find(b => b.id === backupId);
      
      if (!backup) {
        throw new Error('Backup not found');
      }
      
      const restoredData: StoredResumeData = {
        data: backup.data,
        metadata: {
          ...backup.metadata,
          lastModified: new Date(),
          lastSaved: new Date()
        }
      };
      
      // Save the restored data
      this.saveResumeData(restoredData.data, restoredData.metadata);
      
      console.log('Data restored from backup:', backupId);
      return restoredData;
    } catch (error) {
      console.error('Failed to restore from backup:', error);
      return null;
    }
  }

  public exportData(): string {
    const storedData = this.loadResumeData();
    if (!storedData) {
      throw new Error('No data to export');
    }
    
    const exportData = {
      ...storedData,
      exportedAt: new Date().toISOString(),
      version: this.CURRENT_VERSION
    };
    
    return JSON.stringify(exportData, null, 2);
  }

  public importData(jsonData: string): StoredResumeData {
    try {
      const importedData = JSON.parse(jsonData);
      
      // Validate imported data structure
      if (!importedData.data || !importedData.metadata) {
        throw new Error('Invalid data format');
      }
      
      // Migrate if necessary
      let data = importedData.data;
      if (importedData.metadata.version < this.CURRENT_VERSION) {
        data = this.migrateData(data, importedData.metadata.version);
      }
      
      // Create new metadata
      const metadata = this.createMetadata(data);
      
      const storedData: StoredResumeData = { data, metadata };
      
      // Save imported data
      this.saveResumeData(data, metadata);
      
      console.log('Data imported successfully');
      return storedData;
    } catch (error) {
      console.error('Failed to import data:', error);
      throw new Error('Failed to import data: Invalid format or corrupted data');
    }
  }

  public clearAllData(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
      localStorage.removeItem(this.BACKUP_KEY);
      localStorage.removeItem(this.METADATA_KEY);
      localStorage.removeItem('cvscriptly_crash_recovery');
      
      console.log('All data cleared successfully');
    } catch (error) {
      console.error('Failed to clear data:', error);
      throw new Error('Failed to clear data from local storage');
    }
  }

  public getStorageInfo(): {
    hasData: boolean;
    dataSize: number;
    backupCount: number;
    lastSaved?: Date;
    completionPercentage?: number;
  } {
    const storedData = this.loadResumeData();
    const backups = this.getBackups();
    
    let dataSize = 0;
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      dataSize = data ? new Blob([data]).size : 0;
    } catch (error) {
      console.warn('Failed to calculate data size:', error);
    }
    
    return {
      hasData: !!storedData,
      dataSize,
      backupCount: backups.length,
      lastSaved: storedData?.metadata.lastSaved,
      completionPercentage: storedData?.metadata.completionPercentage
    };
  }
}

export default DataPersistenceService;