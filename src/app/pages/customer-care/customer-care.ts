import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';

const CARE_TOPICS: Readonly<Record<string, string>> = {
  shipping: 'Shipping question',
  returns: 'Returns question',
  privacy: 'Privacy question',
  terms: 'Terms question',
};

@Component({
  selector: 'app-customer-care',
  imports: [RouterLink],
  templateUrl: './customer-care.html',
  styleUrl: './customer-care.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerCare {
  private readonly route = inject(ActivatedRoute);
  private readonly queryParams = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });
  readonly topic = computed(() => CARE_TOPICS[this.queryParams().get('topic') ?? ''] ?? 'General question');
  readonly messageError = signal('');

  sendMessage(email: string, message: string): void {
    const sender = email.trim();
    const question = message.trim();
    if (!sender || !question) {
      this.messageError.set('Add your email address and question before continuing.');
      return;
    }

    const subject = encodeURIComponent(`Skanda Mart support: ${this.topic()}`);
    const body = encodeURIComponent(`Reply to: ${sender}\n\n${question}`);
    window.location.href = `mailto:hello@skandashopping.com?subject=${subject}&body=${body}`;
  }
}
