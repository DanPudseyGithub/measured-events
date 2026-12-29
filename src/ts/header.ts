/**
 * Site header menu: open/close the full-screen menu.
 *
 * - Real <button> toggle with aria-expanded / aria-controls
 * - Esc closes; focus is trapped in the header while open and returns to the
 *   toggle on close
 * - Body scroll is locked while open
 * - The underlay circle grows from the toggle (CSS reads the origin from
 *   --measured-menu-origin-x/y); animations respect prefers-reduced-motion in CSS
 */

const OPEN_CLASS = 'is-menu-open';
const ROOT_OPEN_CLASS = 'has-menu-open';
const FOCUSABLE = [
	'a[href]',
	'button:not([disabled])',
	'input:not([disabled])',
	'select:not([disabled])',
	'textarea:not([disabled])',
	'[tabindex]:not([tabindex="-1"])',
].join( ',' );

export class HeaderMenu {
	private readonly header: HTMLElement;
	private readonly toggle: HTMLButtonElement;
	private readonly menu: HTMLElement;
	private isOpen = false;

	constructor(
		header: HTMLElement,
		toggle: HTMLButtonElement,
		menu: HTMLElement
	) {
		this.header = header;
		this.toggle = toggle;
		this.menu = menu;

		this.menu.inert = true;
		this.toggle.addEventListener( 'click', this.onToggleClick );
		this.menu.addEventListener( 'click', this.onMenuClick );
	}

	open(): void {
		if ( this.isOpen ) {
			return;
		}

		this.isOpen = true;
		this.setOrigin();
		this.lockScroll();

		this.menu.inert = false;
		this.header.classList.add( OPEN_CLASS );
		this.toggle.setAttribute( 'aria-expanded', 'true' );

		document.addEventListener( 'keydown', this.onKeydown );
		window.addEventListener( 'resize', this.onResize );
	}

	close( { restoreFocus = true }: { restoreFocus?: boolean } = {} ): void {
		if ( ! this.isOpen ) {
			return;
		}

		this.isOpen = false;
		this.header.classList.remove( OPEN_CLASS );
		this.toggle.setAttribute( 'aria-expanded', 'false' );
		this.menu.inert = true;
		this.unlockScroll();

		document.removeEventListener( 'keydown', this.onKeydown );
		window.removeEventListener( 'resize', this.onResize );

		if ( restoreFocus ) {
			this.toggle.focus();
		}
	}

	private readonly onToggleClick = (): void => {
		if ( this.isOpen ) {
			this.close();
		} else {
			this.open();
		}
	};

	/**
	 * Close when a link is followed (including in-page anchors like #contact).
	 *
	 * @param event Click event.
	 */
	private readonly onMenuClick = ( event: MouseEvent ): void => {
		const target = event.target as Element | null;

		if ( target?.closest( 'a[href]' ) ) {
			this.close( { restoreFocus: false } );
		}
	};

	/**
	 * Esc closes; Tab is kept inside the header.
	 *
	 * @param event Keyboard event.
	 */
	private readonly onKeydown = ( event: KeyboardEvent ): void => {
		if ( event.key === 'Escape' ) {
			event.preventDefault();
			this.close();
			return;
		}

		if ( event.key === 'Tab' ) {
			this.trapFocus( event );
		}
	};

	private readonly onResize = (): void => {
		this.setOrigin();
	};

	/**
	 * Keep Tab / Shift+Tab inside the header (logo, toggle, menu links).
	 *
	 * @param event Keyboard event.
	 */
	private trapFocus( event: KeyboardEvent ): void {
		const focusable = Array.from(
			this.header.querySelectorAll< HTMLElement >( FOCUSABLE )
		).filter(
			( el ) =>
				! el.closest( '[inert]' ) && el.getClientRects().length > 0
		);

		if ( focusable.length === 0 ) {
			return;
		}

		const first = focusable[ 0 ];
		const last = focusable[ focusable.length - 1 ];
		const active = this.header.ownerDocument.activeElement;

		if (
			event.shiftKey &&
			( active === first || ! this.header.contains( active ) )
		) {
			event.preventDefault();
			last.focus();
		} else if (
			! event.shiftKey &&
			( active === last || ! this.header.contains( active ) )
		) {
			event.preventDefault();
			first.focus();
		}
	}

	/** Centre the underlay circle on the toggle button. */
	private setOrigin(): void {
		const rect = this.toggle.getBoundingClientRect();

		this.header.style.setProperty(
			'--measured-menu-origin-x',
			`${ rect.left + rect.width / 2 }px`
		);
		this.header.style.setProperty(
			'--measured-menu-origin-y',
			`${ rect.top + rect.height / 2 }px`
		);
	}

	private lockScroll(): void {
		const root = document.documentElement;
		const scrollbarWidth = window.innerWidth - root.clientWidth;

		root.style.setProperty(
			'--measured-scrollbar-width',
			`${ scrollbarWidth }px`
		);
		root.classList.add( ROOT_OPEN_CLASS );
	}

	private unlockScroll(): void {
		const root = document.documentElement;

		root.classList.remove( ROOT_OPEN_CLASS );
		root.style.removeProperty( '--measured-scrollbar-width' );
	}
}

/**
 * Set up every header menu on the page.
 */
export function initHeaderMenus(): void {
	document
		.querySelectorAll< HTMLButtonElement >( '[data-menu-toggle]' )
		.forEach( ( toggle ) => {
			const menuId = toggle.getAttribute( 'aria-controls' );
			const menu = menuId ? document.getElementById( menuId ) : null;
			const header = toggle.closest< HTMLElement >( '.site-header' );

			if ( menu && header ) {
				new HeaderMenu( header, toggle, menu );
			}
		} );
}
