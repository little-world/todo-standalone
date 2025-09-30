import {Component, OnInit} from '@angular/core';
import {TodoService} from '../todo.service';
import {Observable} from 'rxjs';
import {Todo} from '../todo.model';
import {AsyncPipe, NgForOf} from '@angular/common';

@Component({
  selector: 'app-todo-list',
  imports: [
    AsyncPipe,
    NgForOf
  ],
  templateUrl: './todo-list.component.html',
  styleUrl: './todo-list.component.css'
})
export class TodoListComponent implements OnInit {
  todos$!: Observable<Todo[]>;

  constructor(private todoService: TodoService) {}

  ngOnInit(): void {
    this.todos$ = this.todoService.todos$;
  }

  async toggleComplete(id: number): Promise<void> {
    await this.todoService.toggleComplete(id);
  }

  async deleteTodo(id: number): Promise<void> {
    await this.todoService.deleteTodo(id);
  }
}
