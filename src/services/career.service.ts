import { Career } from '../repositories/career.repository';
import { getCareers, getCareerById, createCareer, updateCareer, deleteCareer } from '../repositories/career.repository';
import { CareerDto } from '../dtos/career.dto';

export class CareerService {
  async getAll(): Promise<Career[]> {
    return getCareers();
  }

  async getById(id: number): Promise<Career | undefined> {
    return getCareerById(id);
  }

  async create(data: CareerDto): Promise<Career> {
    return createCareer(data.name);
  }

  async update(id: number, data: CareerDto): Promise<Career | undefined> {
    return updateCareer(id, data.name);
  }

  async delete(id: number): Promise<boolean> {
    return deleteCareer(id);
  }
}