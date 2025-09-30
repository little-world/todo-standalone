import {Injectable} from '@angular/core';
import {BehaviorSubject} from 'rxjs';
import {Todo} from './todo.model';

@Injectable({providedIn: 'root'})
export class TodoService {
  private todosSubject = new BehaviorSubject<Todo[]>([]);
  todos$ = this.todosSubject.asObservable();
  private todos: Todo[] = [];
  private id = 0;

  async addTodo(title: string): Promise<void> {
    const newTodo: Todo = {id: ++this.id, title, completed: false};
    this.todos.push(newTodo);
    this.todosSubject.next(this.todos);
  }

  async toggleComplete(id: number): Promise<void> {
    this.todos = this.todos.map(todo =>
      todo.id === id ? {...todo, completed: !todo.completed} : todo
    );
    this.todosSubject.next(this.todos);
  }

  async deleteTodo(id: number): Promise<void> {
    this.todos = this.todos.filter(todo => todo.id !== id);
    this.todosSubject.next(this.todos);
  }
}
