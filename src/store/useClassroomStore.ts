import { create } from 'zustand';
import { Classroom } from '@/types/course';
import { mockClassrooms } from '@/data/classrooms';

interface ClassroomState {
  classrooms: Classroom[];
  addClassroom: (data: Omit<Classroom, 'id' | 'image' | 'description'> & { description?: string }) => Classroom;
  getClassroomById: (id: string) => Classroom | undefined;
}

export const useClassroomStore = create<ClassroomState>((set, get) => ({
  classrooms: mockClassrooms,

  getClassroomById: (id) => get().classrooms.find(c => c.id === id),

  addClassroom: (data) => {
    const id = 'cr_' + Date.now();
    const newClassroom: Classroom = {
      id,
      name: data.name,
      location: data.location,
      capacity: data.capacity,
      equipment: data.equipment,
      description: data.description || `${data.name}，位于${data.location}，可容纳${data.capacity}人。`,
      image: 'https://picsum.photos/id/1082/750/400'
    };

    console.log('[Classroom] Adding new classroom:', newClassroom);

    set({
      classrooms: [...get().classrooms, newClassroom]
    });

    return newClassroom;
  }
}));
