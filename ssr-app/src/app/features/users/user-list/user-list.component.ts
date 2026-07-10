import { Component, inject, signal } from '@angular/core';
import { NgClass } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { UserService } from '../../../core/services/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { AppUser, UserRole, USER_ROLE_LABELS } from '../../../core/models/user.model';
import { UserDialogComponent } from '../user-dialog/user-dialog.component';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [
    NgClass,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './user-list.component.html',
  styleUrl: './user-list.component.scss',
})
export class UserListComponent {
  private readonly userService = inject(UserService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly authService = inject(AuthService);

  readonly users = signal<AppUser[]>([]);
  readonly loading = signal(false);
  readonly roleLabels = USER_ROLE_LABELS;
  readonly currentUserId = this.authService.user()?.id;

  constructor() {
    this.listar();
  }

  listar(): void {
    this.loading.set(true);
    this.userService.listar().subscribe({
      next: (users) => {
        this.users.set(users);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.showMessage('No se pudieron cargar los usuarios', 'error-snackbar');
      },
    });
  }

  onCreate(): void {
    const dialogRef = this.dialog.open(UserDialogComponent, {
      width: '480px',
      data: { mode: 'create' },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.showMessage('Usuario creado correctamente', 'success-snackbar');
        this.listar();
      }
    });
  }

  onEdit(user: AppUser): void {
    const dialogRef = this.dialog.open(UserDialogComponent, {
      width: '480px',
      data: { mode: 'edit', user },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.showMessage('Usuario actualizado correctamente', 'success-snackbar');
        this.listar();
      }
    });
  }

  onDelete(user: AppUser): void {
    if (user.id === this.currentUserId) {
      this.showMessage('No puedes eliminar tu propio usuario', 'error-snackbar');
      return;
    }

    const confirmed = confirm(`¿Deseas eliminar al usuario "${user.name}"?`);
    if (!confirmed) {
      return;
    }

    this.userService.eliminar(user.id).subscribe({
      next: () => {
        this.showMessage('Usuario eliminado correctamente', 'success-snackbar');
        this.listar();
      },
      error: () => this.showMessage('No se pudo eliminar el usuario', 'error-snackbar'),
    });
  }

  getRoleLabel(role: UserRole): string {
    return this.roleLabels[role];
  }

  roleClass(role: UserRole): string {
    return role === 'ADMIN' ? 'is-progress' : 'is-pending';
  }

  private showMessage(message: string, panelClass: string): void {
    this.snackBar.open(message, '', {
      duration: 4000,
      panelClass: [panelClass],
      horizontalPosition: 'end',
      verticalPosition: 'top',
    });
  }
}
