// Crop database exports for Myplotmanager

// Re-export from Dasboard cropDatabase
export { 
  CROP_DATABASE,  
  EUDR_QUESTIONS,
  HEALTH_QUESTIONS,
  getCropByName,  
  getCropColorByName,
  getCropsByCategory
} from '../Dasboard /cropDatabase';

export type { CropInfo, EUDRQuestion, HealthQuestion } from '../Dasboard /cropDatabase';
