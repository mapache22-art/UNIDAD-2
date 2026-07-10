import { Component, Inject, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { UserService } from '../../../core/services/user.service';
import { AppUser, USER_ROLE_LABELS, UserRole } from '../../../core/models/user.model';

export interface UserDialogData {
  mode: 'create' | 'edit';
  user?: AppUser;
}

@Component({
  selector: 'app-user-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatSnackBarModule,
  ],
  templateUrl: './user-dialog.component.html',
  styleUrl: './user-dialog.component.scss',
})
export class UserDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly userService = inject(UserService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly dialogRef = inject(MatDialogRef<UserDialogComponent>);

  readonly saving = signal(false);
  readonly roleOptions: UserRole[] = ['ADMIN', 'USER'];
  readonly roleLabels = USER_ROLE_LABELS;

  userForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    role: ['USER' as UserRole, [Validators.required]],
  });

  constructor(@Inject(MAT_DIALOG_DATA) public data: UserDialogData) {
    if (this.data.mode === 'edit' && this.data.user) {
      this.userForm.patchValue({
        name: this.data.user.name,
        email: this.data.user.email,
        role: this.data.user.role,
      });
      // En edición la contraseña es opcional: si se deja vacía, no se cambia.
      this.userForm.get('password')?.setValidators([Validators.minLength(6)]);
      this.userForm.get('password')?.updateValueAndValidity();
    }
  }

  get isEdit(): boolean {
    return this.data.mode === 'edit';
  }

  isInvalid(controlName: string): boolean {
    const control = this.userForm.get(controlName);
    return !!control && control.touched && control.invalid;
  }

  onSave(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    const { name, email, password, role } = this.userForm.getRawValue();
    this.saving.set(true);

    if (this.isEdit) {
      const updateData: { name: string; email: string; role: UserRole; password?: string } = {
        name: name!,
        email: email!,
        role: role as UserRole,
      };
      if (password) {
        updateData.password = password;
      }

      this.userService.actualizar(this.data.user!.id, updateData).subscribe({
        next: (user) => {
          this.saving.set(false);
          this.dialogRef.close(user);
        },
        error: (error) => {
          this.saving.set(false);
          this.showError(error?.error?.message ?? 'Ocurrió un error al guardar el usuario');
        },
      });
    } else {
      this.userService
        .crear({ name: name!, email: email!, password: password!, role: role as UserRole })
        .subscribe({
          next: (user) => {
            this.saving.set(false);
            this.dialogRef.close(user);
          },
          error: (error) => {
            this.saving.set(false);
            this.showError(error?.error?.message ?? 'Ocurrió un error al guardar el usuario');
          },
        });
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  private showError(message: string): void {
    this.snackBar.open(message, '', {
      duration: 4000,
      panelClass: ['error-snackbar'],
      horizontalPosition: 'end',
      verticalPosition: 'top',
    });
  }
}
