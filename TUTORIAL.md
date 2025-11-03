# Angular Todo App with Standalone Components - Tutorial

## Prerequisites

This tutorial assumes you have:
- Angular CLI installed (version 14+)
- A new Angular project created with standalone components
- Two components already generated:
  - `TodoFormComponent`
  - `TodoListComponent`
- Basic understanding of TypeScript and RxJS

If you haven't generated these components yet, run:
```bash
ng generate component todo-form --standalone
ng generate component todo-list --standalone
ng generate service todo
```

---

## What Are Standalone Components?

**Standalone components** (introduced in Angular 14, stable in 15) represent a major shift in Angular architecture:

### Before (NgModule):
```typescript
@NgModule({
  declarations: [Component1, Component2],
  imports: [CommonModule, FormsModule],
})
export class MyModule {}
```

### After (Standalone):
```typescript
@Component({
  selector: 'my-component',
  imports: [CommonModule, FormsModule],  // Import directly!
  standalone: true  // No NgModule needed
})
export class MyComponent {}
```

### Key Benefits:
- ✅ **Simpler** - No NgModule boilerplate
- ✅ **Clearer** - Dependencies visible in component
- ✅ **Lazy loading** - Easier code splitting
- ✅ **Tree shaking** - Better bundle optimization
- ✅ **Migration path** - Can coexist with NgModule

---

## Architecture Overview

```
┌─────────────────────────────────────────────┐
│         App Component (Standalone)          │
│  • No NgModule                              │
│  • Direct component imports                 │
└──────────┬──────────────────┬───────────────┘
           │                  │
    ┌──────▼──────┐    ┌─────▼──────┐
    │  TodoForm   │    │  TodoList  │
    │ (Standalone)│    │(Standalone)│
    └──────┬──────┘    └─────┬──────┘
           │                 │
           └────────┬────────┘
                    │
           ┌────────▼────────┐
           │  TodoService    │
           │ BehaviorSubject │
           │ + async/await   │
           └─────────────────┘
```

**What makes this unique:**
- **Standalone components** - No NgModule
- **Direct imports** - Import what you need in each component
- **BehaviorSubject** - Classic reactive state
- **async/await** - Modern async pattern
- **Mix of old and new** - Transition architecture

---

## Step 1: Create the Todo Model

### Create `src/app/todo.model.ts`:

```typescript
export interface Todo {
  id: number;
  title: string;
  completed: boolean;
}
```

Standard interface for todo items.

---

## Step 2: Create the TodoService

Service with BehaviorSubject and async/await.

### Create `src/app/todo.service.ts`:

```typescript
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
```

### What's Unique Here:

#### 1. **async/await Methods**
```typescript
async addTodo(title: string): Promise<void> {
  // ...
}
```

**Why async/await?**
- Prepares for HTTP calls
- Modern async pattern
- Easier to read than Observables for simple operations
- Can use `await` with Promises

**Current vs Future:**
```typescript
// Current (synchronous)
async addTodo(title: string): Promise<void> {
  const newTodo: Todo = {id: ++this.id, title, completed: false};
  this.todos.push(newTodo);
  this.todosSubject.next(this.todos);
}

// Future (with HTTP)
async addTodo(title: string): Promise<void> {
  const newTodo = await this.http.post<Todo>('/api/todos', {title}).toPromise();
  this.todos.push(newTodo);
  this.todosSubject.next(this.todos);
}
```

#### 2. **BehaviorSubject Pattern**
```typescript
private todosSubject = new BehaviorSubject<Todo[]>([]);
todos$ = this.todosSubject.asObservable();
```

- Same as classic Angular
- Reactive state management
- Observable for components to subscribe

#### 3. **Mix of Patterns**
- **BehaviorSubject** - Classic RxJS
- **async/await** - Modern async
- **Observables** - For reactive updates

This creates a **bridge architecture** between old and new patterns.

---

## Step 3: Build the TodoForm Component

Standalone component with direct imports.

### Update `src/app/todo-form/todo-form.component.ts`:

```typescript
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
```

### Key Differences from NgModule Version:

#### 1. **Direct Imports**
```typescript
@Component({
  selector: 'app-todo-form',
  imports: [FormsModule],  // Import directly here!
  // ...
})
```

**Before (NgModule):**
```typescript
// Had to import in AppModule
@NgModule({
  imports: [FormsModule],
  declarations: [TodoFormComponent]
})
```

**After (Standalone):**
```typescript
// Import directly in component
@Component({
  imports: [FormsModule]
})
```

**Benefits:**
- ✅ Clear dependencies per component
- ✅ No need to hunt through modules
- ✅ Better tree shaking
- ✅ Easier lazy loading

#### 2. **No standalone: true (Implicit)**
In Angular 17+, components are standalone by default unless you specify `standalone: false`.

#### 3. **async/await in Component**
```typescript
async addTodo(): Promise<void> {
  if (this.todoTitle.trim()) {
    await this.todoService.addTodo(this.todoTitle);
    this.todoTitle = '';
  }
}
```

- Can use `await` directly
- Cleaner than `.then()`
- Prepares for async operations

### Update `src/app/todo-form/todo-form.component.html`:

```html
<form (ngSubmit)="addTodo()">
  <input [(ngModel)]="todoTitle" name="title" placeholder="Add a todo" required />
  <button type="submit">Add</button>
</form>
```

Same as classic version - templates don't change.

---

## Step 4: Build the TodoList Component

### Update `src/app/todo-list/todo-list.component.ts`:

```typescript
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
```

### Key Features:

#### 1. **Direct Import of Pipes and Directives**
```typescript
import {AsyncPipe, NgForOf} from '@angular/common';

@Component({
  imports: [AsyncPipe, NgForOf],
  // ...
})
```

**What's happening:**
- `AsyncPipe` - For `| async` in template
- `NgForOf` - For `*ngFor` directive
- Must import individually!

**Common imports:**
```typescript
// From @angular/common
AsyncPipe, NgIf, NgFor, NgForOf, NgClass, NgStyle, DatePipe, JsonPipe

// From @angular/forms
FormsModule, ReactiveFormsModule

// From other components
import { MyOtherComponent } from './my-other.component';
```

#### 2. **async/await for Actions**
```typescript
async toggleComplete(id: number): Promise<void> {
  await this.todoService.toggleComplete(id);
}
```

- Consistent async pattern
- Can handle loading states
- Can catch errors easily

**Example with error handling:**
```typescript
async deleteTodo(id: number): Promise<void> {
  try {
    await this.todoService.deleteTodo(id);
  } catch (error) {
    console.error('Failed to delete', error);
    // Show error message to user
  }
}
```

### Update `src/app/todo-list/todo-list.component.html`:

```html
<ul>
  <li *ngFor="let todo of todos$ | async">
    <input type="checkbox" [checked]="todo.completed" (change)="toggleComplete(todo.id)" />
    <span [style.text-decoration]="todo.completed ? 'line-through' : 'none'">
      {{ todo.title }}
    </span>
    <button (click)="deleteTodo(todo.id)">Delete</button>
  </li>
</ul>
```

**Note:** `[style.text-decoration]` is a newer syntax for style binding.

---

## Step 5: Configure the App Component

Standalone root component.

### Update `src/app/app.component.ts`:

```typescript
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {TodoFormComponent} from './todo-form/todo-form.component';
import {TodoListComponent} from './todo-list/todo-list.component';

@Component({
  selector: 'app-root',
  imports: [TodoFormComponent, TodoListComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'todo-standalone';
}
```

### Key Points:

#### 1. **Import Child Components**
```typescript
imports: [TodoFormComponent, TodoListComponent]
```

- Import components like modules!
- No NgModule declarations needed
- Clear component dependencies

#### 2. **No NgModule Anywhere**
The entire app has no `AppModule`! This is the key difference.

### Update `src/app/app.component.html`:

```html
<h1>Angular To-Do App (Standalone)</h1>
<app-todo-form></app-todo-form>
<app-todo-list></app-todo-list>
```

Simple container template.

---

## Step 6: App Configuration

### Check `src/app/app.config.ts`:

```typescript
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [provideZoneChangeDetection({ eventCoalescing: true }), provideRouter(routes)]
};
```

**What's this?**
- Replaces `AppModule` providers
- Functional approach
- Configure app-wide services

**Common providers:**
```typescript
export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(),  // For HTTP calls
    provideAnimations(),  // For animations
    // Custom providers...
  ]
};
```

---

## Step 7: Bootstrap (main.ts)

### Check `src/main.ts`:

```typescript
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));
```

**Key difference:**
- `bootstrapApplication()` instead of `platformBrowserDynamic().bootstrapModule()`
- No module passed!
- Direct component bootstrap

---

## Step 8: Run the Application

```bash
ng serve
```

Open `http://localhost:4200`

---

## How It Works: Data Flow

### Adding a Todo:
```
1. User submits form
   ↓
2. addTodo() called (async function)
   ↓
3. await todoService.addTodo(title)
   ↓
4. Service method executes (currently sync, but async-ready)
   ↓
5. todosSubject.next() emits
   ↓
6. todos$ Observable emits new array
   ↓
7. async pipe receives update
   ↓
8. *ngFor re-renders list
   ↓
9. Promise resolves
   ↓
10. Form clears
```

---

## Key Concepts Explained

### 1. Standalone Components

**Definition:** Components that don't need NgModule.

**Characteristics:**
```typescript
@Component({
  selector: 'my-component',
  imports: [FormsModule, CommonModule],  // Direct imports
  // standalone: true is default in Angular 17+
})
```

**Benefits:**
- ✅ Simpler architecture
- ✅ Better tree shaking
- ✅ Clearer dependencies
- ✅ Easier lazy loading
- ✅ No NgModule complexity

### 2. async/await vs Observables

**async/await:**
```typescript
async addTodo(): Promise<void> {
  await this.service.addTodo(title);
  console.log('Done!');
}
```

**Observables:**
```typescript
addTodo(): void {
  this.service.addTodo(title).subscribe(() => {
    console.log('Done!');
  });
}
```

**When to use each:**

| async/await | Observables |
|-------------|-------------|
| Single async operation | Multiple values over time |
| HTTP calls | Real-time data streams |
| Promise-based APIs | Event streams |
| Sequential operations | Reactive pipelines |

**In this app:**
- Service methods: `async/await` (prepares for HTTP)
- State stream: `Observable` (reactive updates)

### 3. Direct Imports Pattern

**What to import:**
```typescript
@Component({
  imports: [
    // Pipes
    AsyncPipe, DatePipe, JsonPipe,

    // Directives
    NgIf, NgFor, NgClass, NgStyle,

    // Modules
    FormsModule, ReactiveFormsModule,

    // Other components
    MyChildComponent
  ]
})
```

**Import sources:**
```typescript
// Common pipes/directives
import { AsyncPipe, NgForOf } from '@angular/common';

// Forms
import { FormsModule } from '@angular/forms';

// Your components
import { MyComponent } from './my.component';
```

### 4. Migration from NgModule

**Converting a component:**

Before:
```typescript
// component
@Component({ selector: 'my-component' })
export class MyComponent {}

// module
@NgModule({
  declarations: [MyComponent],
  imports: [CommonModule, FormsModule]
})
export class MyModule {}
```

After:
```typescript
// Just the component!
@Component({
  selector: 'my-component',
  imports: [CommonModule, FormsModule]
})
export class MyComponent {}
```

---

## Advantages of This Architecture

### Compared to NgModule:
1. **Simpler** - No module boilerplate
2. **Clearer** - See dependencies at a glance
3. **Better performance** - Improved tree shaking
4. **Easier lazy loading** - Direct component imports
5. **Less confusion** - No "where do I declare this?" questions

### Compared to Pure Signals:
1. **Familiar** - Uses Observable patterns
2. **RxJS power** - Full operator library
3. **Gradual migration** - Can add signals incrementally
4. **Async-ready** - Built for HTTP integration

### Trade-offs:
| Benefit | Cost |
|---------|------|
| More explicit imports | More import statements |
| Better tree shaking | Need to know what to import |
| No NgModule | Different mental model |
| Clearer dependencies | Initial learning curve |

---

## Common Patterns

### Pattern 1: Importing Common Utilities
```typescript
import { CommonModule } from '@angular/common';

@Component({
  imports: [CommonModule],  // Gets NgIf, NgFor, AsyncPipe, etc.
})
```

### Pattern 2: Selective Imports (Better)
```typescript
import { AsyncPipe, NgForOf } from '@angular/common';

@Component({
  imports: [AsyncPipe, NgForOf],  // Only what you need
})
```

### Pattern 3: async/await with Loading State
```typescript
isLoading = false;

async addTodo(): Promise<void> {
  this.isLoading = true;
  try {
    await this.todoService.addTodo(this.todoTitle);
    this.todoTitle = '';
  } catch (error) {
    console.error('Failed to add todo', error);
  } finally {
    this.isLoading = false;
  }
}
```

### Pattern 4: Component Composition
```typescript
@Component({
  selector: 'parent',
  imports: [ChildComponent, OtherComponent],
  template: `
    <child-component />
    <other-component />
  `
})
export class ParentComponent {}
```

---

## Project Structure

```
src/app/
├── app.config.ts               # App configuration (no NgModule!)
├── app.routes.ts               # Routes definition
├── app.component.ts            # Root standalone component
├── todo.model.ts               # Todo interface
├── todo.service.ts             # Service with BehaviorSubject + async/await
├── todo-form/
│   ├── todo-form.component.ts  # Standalone with FormsModule import
│   └── todo-form.component.html
└── todo-list/
    ├── todo-list.component.ts  # Standalone with AsyncPipe/NgForOf imports
    └── todo-list.component.html
```

---

## Troubleshooting

### Error: "Can't bind to 'ngModel'"
**Solution:** Import FormsModule in the component:
```typescript
@Component({
  imports: [FormsModule]
})
```

### Error: "Can't use pipe 'async'"
**Solution:** Import AsyncPipe:
```typescript
import { AsyncPipe } from '@angular/common';

@Component({
  imports: [AsyncPipe]
})
```

### Error: "*ngFor not recognized"
**Solution:** Import NgForOf:
```typescript
import { NgForOf } from '@angular/common';

@Component({
  imports: [NgForOf]
})
```

**Or use CommonModule** (includes everything):
```typescript
import { CommonModule } from '@angular/common';

@Component({
  imports: [CommonModule]
})
```

---

## Migration Strategies

### From NgModule to Standalone:

1. **Start with leaf components** (no children)
2. **Add standalone: true** (Angular 14-16, implicit in 17+)
3. **Move imports to component**
4. **Remove from NgModule declarations**
5. **Work up the component tree**

### From BehaviorSubject to Signals:

```typescript
// Before (this tutorial)
private todosSubject = new BehaviorSubject<Todo[]>([]);
todos$ = this.todosSubject.asObservable();

// After (signals)
todos = signal<Todo[]>([]);
```

### From async/await to Signals:

```typescript
// Before
async addTodo(title: string): Promise<void> {
  // ...
}

// After
addTodo(title: string): void {
  // Synchronous with signals
}
```

---

## When to Use This Architecture

### ✅ Good fit:
- New Angular 14+ projects
- Migrating from NgModule
- Want modern patterns but keep RxJS
- Need async/await for HTTP calls
- Teams familiar with Observables

### 🤔 Consider alternatives:
- **Pure signals** - If starting fresh on Angular 16+
- **NgModule** - If maintaining older codebase
- **NgRx Signal Store** - If need state management

---

## Best Practices

1. ✅ **Import only what you need** - Better tree shaking
2. ✅ **Use async/await for async operations** - Cleaner code
3. ✅ **Keep BehaviorSubject for reactive streams** - Good for real-time updates
4. ✅ **Use async pipe** - Avoid manual subscriptions
5. ✅ **Import CommonModule only if needed** - Or import selectively
6. ✅ **Group related imports** - Readability
7. ✅ **Use appConfig for providers** - Central configuration

---

## Summary

This tutorial covered:
- ✅ **Standalone components** - No NgModule needed
- ✅ **Direct imports** - Clear dependencies
- ✅ **BehaviorSubject** - Reactive state
- ✅ **async/await** - Modern async pattern
- ✅ **Observables** - For reactive streams
- ✅ **appConfig** - Functional configuration
- ✅ **Bridge architecture** - Mix of old and new

**You've learned:**
- How to build Angular apps without NgModule
- How to import dependencies directly
- How to mix async/await with Observables
- The transition architecture between classic and modern Angular
- A practical, production-ready pattern

This is the **recommended starting point** for new Angular applications in the 14-17 era!

---

## Next Steps

1. **Add HTTP calls** - Use HttpClient with async/await
2. **Migrate to signals** - Replace BehaviorSubject
3. **Add routing** - Standalone route configuration
4. **Add lazy loading** - Easy with standalone components
5. **Explore inject()** - Modern DI pattern
6. **Try new control flow** - `@if`, `@for` syntax
7. **Compare architectures** - Try other tutorials

Happy coding with Standalone Components!
