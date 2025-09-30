import { Component } from '@angular/core';
import {TodoService} from '../todo.service';
import {FormsModule} from '@angular/forms';

@Component({
  selector: 'app-todo-form',
  imports: [
    FormsModule
  ],
  templateUrl: './todo-form.component.html',
  styleUrl: './todo-form.component.css'
})
export class TodoFormComponent {
  todoTitle = '';

  constructor(private todoService: TodoService) {}

  async addTodo(): Promise<void> {
    if (this.todoTitle.trim()) {
      await this.todoService.addTodo(this.todoTitle);
      this.todoTitle = '';
    }
  }
}
