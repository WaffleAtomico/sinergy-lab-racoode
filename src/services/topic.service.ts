import { Topic } from '../repositories/topic.repository';
import { getTopics, getTopicById, createTopic, updateTopic, deleteTopic } from '../repositories/topic.repository';

export class TopicService {
  async getAll(): Promise<Topic[]> {
    return getTopics();
  }

  async getById(id: number): Promise<Topic | undefined> {
    return getTopicById(id);
  }

  async create(data: { name: string }): Promise<Topic> {
    return createTopic(data.name);
  }

  async update(id: number, data: { name: string }): Promise<Topic | undefined> {
    return updateTopic(id, data.name);
  }

  async delete(id: number): Promise<boolean> {
    return deleteTopic(id);
  }
}