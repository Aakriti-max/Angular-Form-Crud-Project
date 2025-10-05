import { Component, OnInit } from '@angular/core';
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Router } from '@angular/router';
import { NotificationsService } from '../../Shared/notifications.service';
import { AuthServiceService } from '../../Auth/Services/auth-service.service';
import { InnerPagesService } from '../Services/inner-pages.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-bronze-citizen-profile-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './bronze-citizen-profile-list.component.html',
  styleUrls: ['./bronze-citizen-profile-list.component.css']
})
export class BronzeCitizenProfileListComponent implements OnInit {
  questions: Question[] = [];
  isLoading = true;
  isSubmitting = false;
  error: string | null = null;
  userData: any;

  constructor(
    private notification: NotificationsService,
    private authService: AuthServiceService,
    private router: Router,
    private innerService: InnerPagesService
  ) {}

  async ngOnInit(): Promise<void> {
    try {
      const userArray = this.authService.getUser(); 

      if (!userArray || !Array.isArray(userArray) || !userArray[0]?.attributes?.data) {
        throw new Error('User not found in local storage');
      }

      const detailedUserResponse = await firstValueFrom(
        this.authService.getUserDetails(userArray[0].attributes.data.userid)
      );

      const detailedUser = detailedUserResponse.data;

      this.userData = {
        userid: detailedUser.userid,
        labeltype: detailedUser.labeltype,
        labelid: detailedUser.labelid
      };

      await this.fetchQuestions();
    } catch (err: any) {
      this.notification.error('Failed to initialize user details: ' + (err.message || err));
    }
  }

  async fetchQuestions() {
    this.isLoading = true;
    this.error = null;

    try {
      this.innerService.YouthQuestionsLIst().subscribe((res: any) => {
        const questionsData = res.data[0].attributes.data;
        this.questions = questionsData.map((q: any) => ({
          ...q,
          additionalComment: '',
          entries: [
            { name: '', age: '', phone: '', phoneExistsError: false },
            { name: '', age: '', phone: '', phoneExistsError: false }
          ]
        }));
      });
    } catch (err: any) {
      this.error = err.message || 'Failed to load questions.';
      this.notification.error(this.error ?? 'An unknown error occurred');

    } finally {
      this.isLoading = false;
    }
  }

  addEntry(questionIndex: number): void {
    this.questions[questionIndex].entries.push({ name: '', age: '', phone: '', phoneExistsError: false });
  }

  removeEntry(questionIndex: number, entryIndex: number): void {
    if (this.questions[questionIndex].entries.length > 2) {
      this.questions[questionIndex].entries.splice(entryIndex, 1);
    }
  }

  isValidName(name: string): boolean {
    return /^[a-zA-Z]+(?: [a-zA-Z]+)*$/.test(name.trim());
  }

  isValidAge(age: string): boolean {
    return /^\d{1,2}$/.test(age);
  }

  isValidPhone(phone: string): boolean {
    return /^\d{10}$/.test(phone);
  }

  isDuplicatePhone(questionIndex: number, currentIndex: number, phone: string): boolean {
    const phones = this.questions[questionIndex].entries.map((entry, idx) => idx !== currentIndex ? entry.phone : null);
    return phones.includes(phone);
  }

  resetForm(): void {
    this.questions = this.questions.map((q) => ({
      ...q,
      additionalComment: '',
      entries: [
        { name: '', age: '', phone: '', phoneExistsError: false },
        { name: '', age: '', phone: '', phoneExistsError: false }
      ]
    }));
  }

  async checkPhoneExists(entry: Entry): Promise<void> {
    entry.phoneExistsError = false;
    if (this.isValidPhone(entry.phone)) {
      try {
        this.innerService.checkPhoneExist({ phone: entry.phone }).subscribe((res: any) => {
          entry.phoneExistsError = res.exists;
        });
      } catch (err: any) {
        this.notification.error(`Error checking phone: ${entry.phone}`);
      }
    }
  }

  async submitForm(): Promise<void> {
    if (!this.userData?.userid || !this.userData?.labeltype || !this.userData?.labelid) {
      this.notification.error('User information incomplete. Please login again.');
      return;
    }

    this.isSubmitting = true;
    const globalPhoneSet = new Set<string>();

    for (let qIndex = 0; qIndex < this.questions.length; qIndex++) {
      const question = this.questions[qIndex];

      for (let eIndex = 0; eIndex < question.entries.length; eIndex++) {
        const entry = question.entries[eIndex];

        if (!this.isValidName(entry.name)) {
          this.notification.error(`Invalid name in Question ${qIndex + 1}, Entry ${eIndex + 1}`);
          this.isSubmitting = false;
          return;
        }

        if (!this.isValidAge(entry.age)) {
          this.notification.error(`Invalid age in Question ${qIndex + 1}, Entry ${eIndex + 1}`);
          this.isSubmitting = false;
          return;
        }

        if (!this.isValidPhone(entry.phone)) {
          this.notification.error(`Invalid phone number in Question ${qIndex + 1}, Entry ${eIndex + 1}`);
          this.isSubmitting = false;
          return;
        }

        if (globalPhoneSet.has(entry.phone)) {
          this.notification.error(`Duplicate phone number found: ${entry.phone}`);
          this.isSubmitting = false;
          return;
        }

        globalPhoneSet.add(entry.phone);
        try {
          const res: any = await firstValueFrom(this.innerService.checkPhoneExist({ phone: entry.phone }));
          if (res.exists) {
            entry.phoneExistsError = true;
            this.notification.error(`Phone number ${entry.phone} already exists`);
            this.isSubmitting = false;
            return;
          }
        } catch (err: any) {
          this.notification.error(`Error verifying phone: ${entry.phone}`);
          this.isSubmitting = false;
          return;
        }
      }
    }

    const submissionId = 'SUB' + Date.now();
    const allEntries = this.questions.flatMap((q: Question) =>
      q.entries.map((entry: Entry) => ({
        questionid: q.questionid,
        userid: this.userData.userid,
        general_answer: q.additionalComment,
        name: entry.name,
        age: entry.age,
        phone: entry.phone,
        labeltype: this.userData.labeltype,
        labelid: this.userData.labelid,
        submission_id: submissionId
      }))
    );

    let submittedCount = 0;
    let failedCount = 0;

    for (const entry of allEntries) {
      try {
        await firstValueFrom(this.innerService.submitAnswer(entry));
        submittedCount++;
      } catch (error: any) {
        failedCount++;
        this.notification.error(`Failed to submit an entry: ${error.message}`);
      }
    }

    if (failedCount === 0) {
      this.notification.success('All responses submitted successfully!');
      this.resetForm();
      this.router.navigate(['/arearesponse']);
    } else {
      this.notification.error(`${failedCount} entries failed to submit.`);
    }

    this.isSubmitting = false;
  }
}

interface Entry {
  name: string;
  age: string;
  phone: string;
  phoneExistsError?: boolean;
}

interface Question {
  questionid: number;
  question_number: number;
  question_text_english: string;
  question_text_punjabi: string;
  additionalComment: string;
  entries: Entry[];
}
