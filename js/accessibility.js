/**
 * Skip links move keyboard focus to their target immediately.
 *
 * main.js handles every "#..." link with a smooth scroll and only moves focus when the scroll ends
 * (up to ~2 s), so a keyboard user who presses Tab straight away lands back in the header. This
 * handler is registered first (this file loads before main.js), focuses the target at once, scrolls
 * it into view, and stops main.js from handling the skip link so focus is never pulled back later.
 */
( function () {
	var reduced = window.matchMedia( '(prefers-reduced-motion: reduce)' );
	document.querySelectorAll( 'a.skip-link[href^="#"]' ).forEach( function ( link ) {
		link.addEventListener( 'click', function ( event ) {
			var id = link.getAttribute( 'href' ).slice( 1 );
			var target = id && document.getElementById( id );
			if ( ! target ) return;
			event.preventDefault();
			event.stopImmediatePropagation();
			if ( ! target.hasAttribute( 'tabindex' ) ) target.setAttribute( 'tabindex', '-1' );
			target.focus( { preventScroll: true } );
			target.scrollIntoView( { behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' } );
			if ( location.hash !== '#' + id ) history.pushState( null, '', '#' + id );
		} );
	} );
}() );
