import { Skill } from '../repositories/skill.repository';
import { getSkills, getSkillById, createSkill, updateSkill, deleteSkill } from '../repositories/skill.repository';
import { SkillDto } from '../dtos/skill.dto';

export class SkillService {
  async getAll(): Promise<Skill[]> {
    return getSkills();
  }

  async getById(id: number): Promise<Skill | undefined> {
    return getSkillById(id);
  }

  async create(data: SkillDto): Promise<Skill> {
    return createSkill(data.name);
  }

  async update(id: number, data: SkillDto): Promise<Skill | undefined> {
    return updateSkill(id, data.name);
  }

  async delete(id: number): Promise<boolean> {
    return deleteSkill(id);
  }
}