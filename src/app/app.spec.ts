import { TestBed } from '@angular/core/testing';
import {
  ActivatedRoute,
  ActivatedRouteSnapshot,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { afterEach, vi } from 'vitest';
import { App } from './app';
import { AdminAuthService, adminGuard } from './core/auth/admin-auth';
import { CartService } from './core/services/cart';
import { OrdersService } from './core/services/orders';
import { ProfileService } from './core/services/profile';
import { ProductService } from './core/services/products';
import { WishlistService } from './core/services/wishlist';
import { ProductCard } from './shared/components/product-card/product-card';
import { Admin } from './pages/admin/admin';
import { AdminLogin } from './pages/admin-login/admin-login';
import { Checkout } from './pages/checkout/checkout';
import { CustomerCare } from './pages/customer-care/customer-care';
import { Home } from './pages/home/home';
import { Profile } from './pages/profile/profile';
import { Shopping } from './pages/shopping/shopping';
import { Wishlist } from './pages/wishlist/wishlist';
import { ProductDetail } from './pages/product-detail/product-detail';
import { ShopperLogin } from './pages/shopper-login/shopper-login';
import { Tracking } from './pages/tracking/tracking';

describe('Skanda Shopping', () => {
  beforeEach(async () => {
    localStorage.clear();
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      imports: [
        App, Admin, AdminLogin, Checkout, CustomerCare, Home, Profile, Shopping, ShopperLogin, Tracking,
        Wishlist, ProductDetail, ProductCard,
      ],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  describe('app shell', () => {
    it('creates the app', () => {
      const fixture = TestBed.createComponent(App);

      expect(fixture.componentInstance).toBeTruthy();
    });

    it('shows primary navigation including order tracking', async () => {
      const fixture = TestBed.createComponent(App);
      await fixture.whenStable();
      const navigation = fixture.nativeElement.querySelector('nav') as HTMLElement;

      expect(navigation.textContent).toContain('Home');
      expect(navigation.querySelector('a[href="/tracking"]')?.textContent).toContain('Track order');
      expect(navigation.textContent).not.toContain('Logout');
      expect(navigation.textContent).not.toContain('Admin');
    });

    it('provides an accessible Shop dropdown with product categories', () => {
      const fixture = TestBed.createComponent(App);
      fixture.detectChanges();
      const dropdown = fixture.nativeElement.querySelector('.shop-dropdown') as HTMLDetailsElement;
      const links = Array.from(dropdown.querySelectorAll('.shop-menu a'));
      const catalogCategories = [...new Set(TestBed.inject(ProductService).products().map((product) => product.category))]
        .sort((first, second) => first.localeCompare(second));

      expect(dropdown.querySelector('summary')?.textContent?.trim()).toBe('Shop');
      expect(dropdown.querySelector('summary')?.getAttribute('aria-label')).toBe('Shop categories');
      expect(links).toHaveLength(10);
      expect(links.map((link) => link.textContent?.trim())).toContain('Clothing & accessories');
      expect(links.map((link) => link.textContent?.trim())).toContain('All products');
      expect(links.slice(1).map((link) => link.textContent?.trim())).toEqual(catalogCategories);
    });

    it('shows search, saved items, and the shopping bag actions', () => {
      const fixture = TestBed.createComponent(App);
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('form[role="search"]')).toBeTruthy();
      expect(fixture.nativeElement.querySelector('a[href="/wishlist"]')?.getAttribute('aria-label'))
        .toContain('Wishlist');
      expect(fixture.nativeElement.querySelector('a[href="/cart"]')?.getAttribute('aria-label'))
        .toContain('Shopping bag');
    });

    it('sends a submitted header search to the product listing', () => {
      const router = TestBed.inject(Router);
      vi.spyOn(router, 'navigate').mockResolvedValue(true);
      const fixture = TestBed.createComponent(App);
      fixture.detectChanges();
      const input = fixture.nativeElement.querySelector('#site-search') as HTMLInputElement;
      input.value = '  stroller  ';
      fixture.nativeElement.querySelector('form[role="search"]')?.dispatchEvent(
        new Event('submit', { bubbles: true, cancelable: true }),
      );

      expect(router.navigate).toHaveBeenCalledWith(['/shopping'], { queryParams: { q: 'stroller' } });
    });

    it('links the Visit address to Google Maps', () => {
      const fixture = TestBed.createComponent(App);
      fixture.detectChanges();
      const mapLink = fixture.nativeElement.querySelector('.visit-map-link') as HTMLAnchorElement;

      expect(mapLink.href).toContain('google.com/maps/search/');
      expect(mapLink.href).toContain('Beethoven');
      expect(mapLink.target).toBe('_blank');
      expect(mapLink.rel).toContain('noopener');
    });

    it('routes customer care and policy links to the help page', () => {
      const fixture = TestBed.createComponent(App);
      fixture.detectChanges();
      const navigation = fixture.nativeElement.querySelector('nav') as HTMLElement;
      const careLinks = Array.from(
        fixture.nativeElement.querySelectorAll('.footer-customer-care a'),
      ) as HTMLAnchorElement[];

      expect(navigation.querySelector('a[href="/customer-care"]')?.textContent).toContain('Help');
      expect(careLinks).toHaveLength(5);
      expect(careLinks[0].getAttribute('href')).toBe('/customer-care');
      expect(careLinks[1].getAttribute('href')).toBe('/customer-care?topic=shipping');
      expect(careLinks[2].getAttribute('href')).toBe('/customer-care?topic=returns');
    });

    it('provides customer care contact actions and validates the message draft', () => {
      const fixture = TestBed.createComponent(CustomerCare);
      fixture.detectChanges();
      const page = fixture.componentInstance;

      expect(fixture.nativeElement.querySelector('a[href^="mailto:hello@skandashopping.com"]')).toBeTruthy();
      expect(fixture.nativeElement.querySelector('a[href^="tel:"]')).toBeTruthy();
      expect(fixture.nativeElement.querySelector('a[href="/tracking"]')).toBeTruthy();
      expect(fixture.nativeElement.querySelector('form')).toBeTruthy();

      page.sendMessage('', '');
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
        'Add your email address',
      );
    });

    it('shows the Account link instead of a profile avatar while signed out', () => {
      TestBed.inject(ProfileService).logoutShopper();
      const fixture = TestBed.createComponent(App);
      fixture.detectChanges();
      const navigation = fixture.nativeElement.querySelector('nav') as HTMLElement;
      const loginLink = fixture.nativeElement.querySelector('.login-link') as HTMLAnchorElement;

      expect(loginLink.textContent).toContain('Account');
      expect(loginLink.getAttribute('href')).toBe('/login');
      expect(navigation.querySelector('.profile-link')).toBeNull();
    });

    it('shows the shopper first-name initial in the profile avatar', () => {
      TestBed.inject(ProfileService).loginShopper({
        fullName: 'Taylor Morgan',
        email: 'taylor@example.com',
      });
      const fixture = TestBed.createComponent(App);
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.profile-avatar')?.textContent?.trim()).toBe('T');
    });

    it('shows profile details and only Logout in the signed-in Skanda profile', () => {
      TestBed.inject(ProfileService).loginShopper({
        fullName: 'Skanda Mende',
        email: 'skanda@example.com',
      });
      const fixture = TestBed.createComponent(Profile);
      fixture.detectChanges();
      const actions = fixture.nativeElement.querySelector('.account-actions') as HTMLElement;

      expect(actions.textContent).toContain('Logout');
      expect(actions.textContent).not.toContain('Login');
      expect(fixture.nativeElement.querySelector('form')).toBeTruthy();
    });

    it('shows Login instead of profile details after signing out', () => {
      const router = TestBed.inject(Router);
      vi.spyOn(router, 'navigate').mockResolvedValue(true);
      const fixture = TestBed.createComponent(Profile);
      fixture.componentInstance.logout();
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.profile-signed-out')?.textContent).toContain('Log in');
      expect(fixture.nativeElement.querySelector('form')).toBeNull();
      expect(router.navigate).toHaveBeenCalledWith(['/profile']);
    });

    it('shows Add items but no Logout in navigation after Saishree signs in', () => {
      TestBed.inject(AdminAuthService).login('Saishree', '2026');
      const fixture = TestBed.createComponent(App);
      fixture.detectChanges();

      const navigation = fixture.nativeElement.querySelector('nav') as HTMLElement;
      expect(navigation.querySelector('a[href="/admin"]')?.textContent).toContain('Add items');
      expect(navigation.textContent).not.toContain('Logout');
      expect(navigation.textContent).not.toContain('Login');
    });
  });

  describe('profile and checkout', () => {
    it('shows a login prompt instead of checkout details to a guest with cart items', () => {
      const fixture = TestBed.createComponent(Checkout);
      fixture.componentInstance.cart.add({ id: 1, name: 'Rainbow stacker', price: 32 });
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.checkout-login-prompt')?.textContent).toContain(
        'Log in to check out',
      );
      expect(fixture.nativeElement.querySelector('.checkout-layout')).toBeNull();
      expect(fixture.nativeElement.querySelector('.checkout-login-prompt a')?.getAttribute('href'))
        .toBe('/login?returnUrl=%2Fcheckout');
    });

    it('hides order details and prompts guests to log in for tracking', () => {
      TestBed.inject(OrdersService).place(
        [{ id: 1, name: 'Rainbow stacker', price: 32, quantity: 1 }],
        32,
      );
      const fixture = TestBed.createComponent(Tracking);
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.tracking-login-prompt')?.textContent).toContain(
        'Log in to view your orders',
      );
      expect(fixture.nativeElement.querySelector('.order-list')).toBeNull();
      expect(fixture.nativeElement.querySelector('.tracking-login-prompt a')?.getAttribute('href'))
        .toBe('/login?returnUrl=%2Ftracking');
    });

    it('shows tracking details to a signed-in shopper', () => {
      TestBed.inject(ProfileService).loginShopper({
        fullName: 'Taylor Morgan',
        email: 'taylor@example.com',
      });
      TestBed.inject(OrdersService).place(
        [{ id: 1, name: 'Rainbow stacker', price: 32, quantity: 1 }],
        32,
      );
      const fixture = TestBed.createComponent(Tracking);
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.order-list')?.textContent).toContain('Rainbow stacker');
    });

    it('starts a shopper session only when all account fields are valid and passwords match', () => {
      const profiles = TestBed.inject(ProfileService);
      const router = TestBed.inject(Router);
      vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
      const login = TestBed.createComponent(ShopperLogin).componentInstance;
      login.loginForm.setValue({
        firstName: 'Taylor',
        lastName: 'Morgan',
        email: 'taylor@example.com',
        password: 'demo-password',
        confirmPassword: 'demo-password',
      });

      login.submit();

      expect(profiles.isShopperLoggedIn()).toBe(true);
      expect(profiles.profile()).toEqual({
        fullName: 'Taylor Morgan',
        email: 'taylor@example.com',
        phone: '',
      });
      expect(localStorage.getItem('skanda-profile')).not.toContain('demo-password');
      expect(router.navigateByUrl).toHaveBeenCalledWith('/profile');
    });

    it('shows required indicators on all shopper login fields', () => {
      const fixture = TestBed.createComponent(ShopperLogin);
      fixture.detectChanges();
      const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
      const requiredInputs = Array.from(form.querySelectorAll('input[required]'));
      const requiredLabels = Array.from(form.querySelectorAll('label[for]'));

      expect(form.textContent).toContain('Fields marked * are required.');
      expect(requiredInputs).toHaveLength(5);
      expect(requiredLabels).toHaveLength(5);
      expect(requiredLabels.every((label) => label.textContent?.includes('*'))).toBe(true);
    });

    it('toggles password visibility independently for both shopper password fields', () => {
      const fixture = TestBed.createComponent(ShopperLogin);
      fixture.detectChanges();
      const password = fixture.nativeElement.querySelector('#shopper-password') as HTMLInputElement;
      const confirmPassword = fixture.nativeElement.querySelector('#confirm-password') as HTMLInputElement;
      const toggles = fixture.nativeElement.querySelectorAll(
        '.password-toggle',
      ) as NodeListOf<HTMLButtonElement>;

      expect(password.type).toBe('password');
      expect(confirmPassword.type).toBe('password');
      expect(toggles[0].getAttribute('aria-label')).toBe('Show password');

      toggles[0].click();
      fixture.detectChanges();

      expect(password.type).toBe('text');
      expect(confirmPassword.type).toBe('password');
      expect(toggles[0].getAttribute('aria-label')).toBe('Hide password');

      toggles[1].click();
      fixture.detectChanges();

      expect(confirmPassword.type).toBe('text');
      expect(toggles[1].getAttribute('aria-label')).toBe('Hide confirm password');
    });

    it('does not start a shopper session when passwords do not match', () => {
      const profiles = TestBed.inject(ProfileService);
      const router = TestBed.inject(Router);
      vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
      const login = TestBed.createComponent(ShopperLogin).componentInstance;
      login.loginForm.setValue({
        firstName: 'Taylor',
        lastName: 'Morgan',
        email: 'taylor@example.com',
        password: 'first-password',
        confirmPassword: 'different-password',
      });

      login.submit();

      expect(login.passwordMismatch()).toBe(true);
      expect(profiles.isShopperLoggedIn()).toBe(false);
      expect(router.navigateByUrl).not.toHaveBeenCalled();
    });

    it('returns a guest to checkout after shopper sign-in', () => {
      const route = TestBed.inject(ActivatedRoute);
      vi.spyOn(route.snapshot.queryParamMap, 'get').mockImplementation((key) =>
        key === 'returnUrl' ? '/checkout' : null,
      );
      const router = TestBed.inject(Router);
      vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
      const login = TestBed.createComponent(ShopperLogin).componentInstance;
      login.loginForm.setValue({
        firstName: 'Taylor',
        lastName: 'Morgan',
        email: 'taylor@example.com',
        password: 'demo-password',
        confirmPassword: 'demo-password',
      });

      login.submit();

      expect(router.navigateByUrl).toHaveBeenCalledWith('/checkout');
    });

    it('returns a guest to tracking after shopper sign-in', () => {
      const route = TestBed.inject(ActivatedRoute);
      vi.spyOn(route.snapshot.queryParamMap, 'get').mockImplementation((key) =>
        key === 'returnUrl' ? '/tracking' : null,
      );
      const router = TestBed.inject(Router);
      vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
      const login = TestBed.createComponent(ShopperLogin).componentInstance;
      login.loginForm.setValue({
        firstName: 'Taylor',
        lastName: 'Morgan',
        email: 'taylor@example.com',
        password: 'demo-password',
        confirmPassword: 'demo-password',
      });

      login.submit();

      expect(router.navigateByUrl).toHaveBeenCalledWith('/tracking');
    });

    it('keeps shopper and Saishree Admin profile details separate', () => {
      const profiles = TestBed.inject(ProfileService);
      profiles.save({
        fullName: 'Skanda Mende',
        email: 'shopper@example.com',
        phone: '+1 555 0100',
      });

      profiles.useAdminProfile();
      expect(profiles.profile()).toEqual({ fullName: 'Saishree', email: '', phone: '' });
      profiles.save({
        fullName: 'Saishree',
        email: 'admin@example.com',
        phone: '+1 555 0200',
      });

      profiles.useShopperProfile();
      expect(profiles.profile().email).toBe('shopper@example.com');
      profiles.useAdminProfile();
      expect(profiles.profile().email).toBe('admin@example.com');
    });

    it('signs in to the Saishree Admin profile with the demo PIN', () => {
      const router = TestBed.inject(Router);
      vi.spyOn(router, 'navigate').mockResolvedValue(true);
      const login = TestBed.createComponent(AdminLogin).componentInstance;
      login.loginForm.controls.name.setValue('Sai Shree');
      login.loginForm.controls.pin.setValue('2026');

      login.submit();

      expect(TestBed.inject(ProfileService).profile().fullName).toBe('Saishree');
      expect(TestBed.inject(AdminAuthService).isAdmin()).toBe(true);
      expect(router.navigate).toHaveBeenCalledWith(['/profile']);
      const profile = TestBed.createComponent(Profile);
      profile.detectChanges();
      expect(profile.nativeElement.querySelector('form')).toBeTruthy();
      expect(profile.nativeElement.querySelector('aside h2')?.textContent).toBe('Saishree');
    });

    it('returns to the shopper profile when Admin signs out', () => {
      const auth = TestBed.inject(AdminAuthService);
      const profiles = TestBed.inject(ProfileService);
      auth.login('Saishree', '2026');
      profiles.useAdminProfile();
      const router = TestBed.inject(Router);
      vi.spyOn(router, 'navigate').mockResolvedValue(true);
      const admin = TestBed.createComponent(Admin).componentInstance;

      admin.logout();

      expect(auth.isAdmin()).toBe(false);
      expect(profiles.profile().fullName).toBe('Skanda Mende');
      expect(router.navigate).toHaveBeenCalledWith(['/login']);
    });

    it('prefills checkout contact details from the profile', () => {
      TestBed.inject(ProfileService).save({
        fullName: 'Taylor Morgan',
        email: 'taylor@example.com',
        phone: '+1 555 0199',
      });

      const fixture = TestBed.createComponent(Checkout);

      expect(fixture.componentInstance.checkoutForm.controls.fullName.value).toBe('Taylor Morgan');
      expect(fixture.componentInstance.checkoutForm.controls.email.value).toBe('taylor@example.com');
      expect(fixture.componentInstance.checkoutForm.controls.phone.value).toBe('+1 555 0199');
    });

    it('shows the order confirmation after checkout submission', () => {
      vi.useFakeTimers();
      TestBed.inject(ProfileService).loginShopper({
        fullName: 'Alex Morgan',
        email: 'alex@example.com',
      });
      const fixture = TestBed.createComponent(Checkout);
      const checkout = fixture.componentInstance;
      checkout.cart.add({ id: 1, name: 'Rainbow stacker', price: 32 });
      checkout.checkoutForm.setValue({
        fullName: 'Alex Morgan',
        email: 'alex@example.com',
        phone: '555-0100',
        address: '123 Main Street',
        city: 'Fremont',
        postalCode: '94538',
        country: 'United States',
        paymentMethod: 'Card',
      });
      checkout.cardForm.setValue({
        cardholderName: 'Alex Morgan',
        cardNumber: '1234567890123',
        expiry: '12/30',
        securityCode: '123',
      });

      checkout.submit();

      expect(checkout.orderPlaced()).toBe(true);
      expect(checkout.cardForm.controls.cardNumber.value).toBe('');
      expect(TestBed.inject(OrdersService).orders()[0]).not.toHaveProperty('cardNumber');
    });

    it('inserts the expiration slash when digits are entered on a numeric keypad', () => {
      TestBed.inject(ProfileService).loginShopper({
        fullName: 'Alex Morgan',
        email: 'alex@example.com',
      });
      const fixture = TestBed.createComponent(Checkout);
      fixture.componentInstance.cart.add({ id: 1, name: 'Rainbow stacker', price: 32 });
      fixture.detectChanges();
      const expiry = fixture.nativeElement.querySelector(
        'input[formcontrolname="expiry"]',
      ) as HTMLInputElement;

      expect(expiry.getAttribute('inputmode')).toBe('numeric');
      expiry.value = '1230';
      expiry.dispatchEvent(new Event('input', { bubbles: true }));
      fixture.detectChanges();

      expect(expiry.value).toBe('12/30');
      expect(fixture.componentInstance.cardForm.controls.expiry.valid).toBe(true);
    });
  });

  describe('order tracking', () => {
    it('persists orders and keeps them after opening Home', () => {
      const orders = TestBed.inject(OrdersService);
      orders.place([{ id: 1, name: 'Rainbow Stacker', price: 38, quantity: 1 }], 38);

      TestBed.createComponent(Home);

      expect(orders.orders()).toHaveLength(1);
      expect(new OrdersService().orders()).toEqual(orders.orders());
    });

    it('advances orders through delivery and removes them afterward', () => {
      vi.useFakeTimers();
      const orders = TestBed.inject(OrdersService);
      orders.place([{ id: 1, name: 'Rainbow Stacker', price: 38, quantity: 1 }], 38);

      vi.advanceTimersByTime(30_000);
      expect(orders.orders()[0].status).toBe('Preparing');

      vi.advanceTimersByTime(30_000);
      expect(orders.orders()[0].status).toBe('Shipped');

      vi.advanceTimersByTime(30_000);
      expect(orders.orders()[0].status).toBe('Out for delivery');

      vi.advanceTimersByTime(30_000);
      expect(orders.orders()[0].status).toBe('Delivered');

      vi.advanceTimersByTime(5000);
      expect(orders.orders()).toEqual([]);
    });
  });

  describe('shopping inventory', () => {
    it('filters products by category and restores the full catalog', () => {
      const shopping = TestBed.createComponent(Shopping).componentInstance;

      shopping.selectCategory('Strollers');
      expect(shopping.filteredProducts().map((product) => product.name)).toEqual(['Everyday stroller']);

      shopping.selectCategory('All');
      expect(shopping.filteredProducts()).toHaveLength(10);
    });

    it('offers only working filters with readable color names and resets them together', () => {
      const fixture = TestBed.createComponent(Shopping);
      fixture.detectChanges();
      const shopping = fixture.componentInstance;

      expect(fixture.nativeElement.querySelector('#age-filter')).toBeNull();
      expect(fixture.nativeElement.querySelector('#size-filter')).toBeNull();
      const colorOptions = fixture.nativeElement.querySelectorAll(
        '#color-filter option',
      ) as NodeListOf<HTMLOptionElement>;
      expect(Array.from(colorOptions).map((option) => option.textContent?.trim()))
        .toContain('Butter yellow');

      shopping.selectedColor.set('#efd6a8');
      expect(shopping.filteredProducts().map((product) => product.name)).toEqual(['First words board book']);

      shopping.selectedColor.set('');
      shopping.setMaxPrice('20');
      expect(shopping.filteredProducts().map((product) => product.name)).toEqual([
        'First words board book',
        'Gentle flow bottle',
      ]);

      shopping.setMaxPrice('189');
      const stacker = shopping.products().find((product) => product.id === 1);
      if (!stacker) {
        throw new Error('Expected the rainbow stacker in the catalog.');
      }
      for (let quantity = 0; quantity < 3; quantity += 1) {
        TestBed.inject(CartService).add(stacker, stacker.stock);
      }
      shopping.setAvailability('sold-out');
      expect(shopping.filteredProducts().map((product) => product.name)).toEqual(['Rainbow stacker']);

      shopping.clearFilters();
      expect(shopping.selectedColor()).toBe('');
      expect(shopping.selectedMaxPrice()).toBeNull();
      expect(shopping.selectedAvailability()).toBe('all');
      expect(shopping.selectedCategory()).toBe('All');
      expect(shopping.filteredProducts()).toHaveLength(10);
    });

    describe('product discovery', () => {
      it('renders the boutique homepage sections using the existing catalog', () => {
        const fixture = TestBed.createComponent(Home);
        fixture.detectChanges();
        const text = fixture.nativeElement.textContent as string;

        expect(text).toContain('Made for');
        expect(text).toContain('Shop by category');
        expect(text).toContain('Little favorites');
        expect(text).toContain('Shopping, made a little sweeter');
        expect(fixture.nativeElement.querySelectorAll('app-product-card')).toHaveLength(4);
        const categoryLinks = Array.from(
          fixture.nativeElement.querySelectorAll('.category-card'),
        ) as HTMLAnchorElement[];
        expect(new Set(categoryLinks.map((link) => link.href)).size).toBe(categoryLinks.length);
      });

      it('adds a homepage product to cart and wishlist from its product card', () => {
        const fixture = TestBed.createComponent(Home);
        fixture.detectChanges();
        const firstCard = fixture.nativeElement.querySelector('app-product-card') as HTMLElement;
        firstCard.querySelector('button[aria-label^="Add "][aria-label$="to wishlist"]')?.dispatchEvent(
          new Event('click', { bubbles: true }),
        );
        firstCard.querySelector('.add-button')?.dispatchEvent(new Event('click', { bubbles: true }));
        fixture.detectChanges();

        expect(TestBed.inject(CartService).count()).toBe(1);
        expect(TestBed.inject(WishlistService).count()).toBe(1);
      });

      it('adds and removes catalog products from a persisted wishlist', () => {
        const wishlist = TestBed.inject(WishlistService);
        wishlist.toggle(1);

        expect(wishlist.has(1)).toBe(true);
        expect(wishlist.count()).toBe(1);
        expect(JSON.parse(localStorage.getItem('skanda-wishlist') ?? '[]')).toEqual([1]);

        wishlist.toggle(1);

        expect(wishlist.has(1)).toBe(false);
        expect(wishlist.count()).toBe(0);
      });

      it('shows only products saved to the wishlist', () => {
        TestBed.inject(WishlistService).toggle(1);
        const fixture = TestBed.createComponent(Wishlist);
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelectorAll('app-product-card')).toHaveLength(1);
        expect(fixture.nativeElement.textContent).toContain('Rainbow stacker');
      });
    });

    it('reduces stock for active orders and restores it on delivery', () => {
      vi.useFakeTimers();
      const orders = TestBed.inject(OrdersService);
      const fixture = TestBed.createComponent(Shopping);
      const product = fixture.componentInstance.products()[3];

      orders.place([
        { id: product.id, name: product.name, price: product.price, quantity: 1 },
      ], product.price);

      expect(fixture.componentInstance.remaining(product)).toBe(3);

      vi.advanceTimersByTime(90_000);
      expect(fixture.componentInstance.remaining(product)).toBe(3);

      vi.advanceTimersByTime(30_000);
      expect(orders.orders()[0].status).toBe('Delivered');
      expect(fixture.componentInstance.remaining(product)).toBe(4);
    });
  });

  describe('Admin profile', () => {
    it('protects the Admin route with the demo PIN for this browser session', () => {
      const adminAuth = TestBed.inject(AdminAuthService);
      const router = TestBed.inject(Router);
      const route = {} as ActivatedRouteSnapshot;
      const state = {} as RouterStateSnapshot;
      const redirect = TestBed.runInInjectionContext(() => adminGuard(route, state));

      expect(redirect instanceof UrlTree).toBe(true);
      expect(router.serializeUrl(redirect as UrlTree)).toBe('/admin-login');
      expect(adminAuth.login('Skanda', '2026')).toBe(false);
      expect(adminAuth.login('Saishree', '0000')).toBe(false);
      expect(adminAuth.isAdmin()).toBe(false);
      expect(adminAuth.login('Saishree', '2026')).toBe(true);
      expect(TestBed.runInInjectionContext(() => adminGuard(route, state))).toBe(true);
      expect(new AdminAuthService().isAdmin()).toBe(true);

      adminAuth.logout();
      expect(adminAuth.isAdmin()).toBe(false);
    });

    it('adds products that immediately appear in Shopping and persist', () => {
      TestBed.inject(AdminAuthService).login('Saishree', '2026');
      const admin = TestBed.createComponent(Admin).componentInstance;
      admin.productForm.setValue({
        name: 'New baby toy',
        category: 'Toys',
        price: 24,
        stock: 4,
        image: '',
        color: '#dfe7da',
      });

      admin.addProduct();

      const shopping = TestBed.createComponent(Shopping).componentInstance;
      expect(shopping.products().some((product) => product.name === 'New baby toy')).toBe(true);
      expect(new ProductService().products().some((product) => product.name === 'New baby toy')).toBe(true);
    });

    it('merges new defaults without dropping products from an older saved catalog', () => {
      localStorage.setItem('skanda-products', JSON.stringify([
        {
          id: 7,
          name: 'Admin-created rattle',
          price: 14,
          color: '#dfe7da',
          category: 'Toys',
          stock: 3,
          image: 'images/baby-book.svg',
        },
      ]));

      const products = new ProductService().products();

      expect(products.some((product) => product.name === 'Admin-created rattle')).toBe(true);
      expect(products.some((product) => product.name === 'Cozy cotton zip suit')).toBe(true);
    });
  });
});
