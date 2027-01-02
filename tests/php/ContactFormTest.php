<?php
/**
 * Contact Form 7 integration (inc/contact-form.php): the spam filter on the
 * name field, and line breaks in HTML emails.
 *
 * @package MeasuredEvents\Tests
 */

namespace MeasuredEvents\Tests;

use PHPUnit\Framework\Attributes\DataProvider;
use WPCF7_FormTag;
use WPCF7_MailTag;
use WPCF7_Submission;
use WPCF7_Validation;

final class ContactFormTest extends TestCase {

	private const NAME_ERROR = 'Please enter your name without links or email addresses.';

	protected function tearDown(): void {
		WPCF7_Submission::$instance = null;
		parent::tearDown();
	}

	/** @return array<string, array{string}> */
	public static function realNames(): array {
		return array_map(
			static fn( string $name ): array => array( $name ),
			array(
				'simple'                => 'Ada Lovelace',
				'apostrophe'            => "Siobhán O'Brien",
				'hyphen'                => 'Anne-Marie Duff',
				'accents'               => 'José Álvarez',
				'title with full stop'  => 'Dr. Priya Shah',
				'initials'              => 'J. R. R. Tolkien',
				'saint'                 => 'St. John Smith',
				'couple'                => 'Mr. & Mrs. Jones',
				'company'               => 'Smith & Co.',
				'particle'              => "Anne d'Arcy",
				'non-latin'             => '李娜',
				'short'                 => 'Li',
				'word that looks a tld' => 'Ian Mecom',
			)
		);
	}

	/** @return array<string, array{string}> */
	public static function spamNames(): array {
		return array_map(
			static fn( string $name ): array => array( $name ),
			array(
				'web address'          => 'Visit example.com',
				'capitals'             => 'CHEAP-PILLS.COM',
				'link'                 => 'http://spam.test',
				'secure link'          => 'Win big https://spam.test/offer',
				'www'                  => 'www.spam',
				'email address'        => 'ada@example.com',
				'bare at sign'         => 'Ada @ Example',
				'short link'           => 'Click bit.ly/abc',
				'country domain'       => 'offers.ru',
				'co.uk'                => 'shop.co.uk',
				'new tld'              => 'crypto.xyz',
			)
		);
	}

	#[DataProvider( 'realNames' )]
	public function test_real_names_are_not_links( string $name ): void {
		$this->assertFalse( measured_events_contains_link( $name ) );
	}

	#[DataProvider( 'spamNames' )]
	public function test_links_and_email_addresses_are_caught( string $name ): void {
		$this->assertTrue( measured_events_contains_link( $name ) );
	}

	public function test_a_name_with_a_link_is_rejected(): void {
		WPCF7_Submission::$instance = new WPCF7_Submission( array( 'your-name' => 'Visit example.com' ) );
		$result                     = new WPCF7_Validation();

		measured_events_validate_name( $result, array( new WPCF7_FormTag( 'your-name', 'text' ) ) );

		$this->assertSame( array( 'your-name' => self::NAME_ERROR ), $result->invalid );
	}

	public function test_a_real_name_is_accepted(): void {
		WPCF7_Submission::$instance = new WPCF7_Submission( array( 'your-name' => "Siobhán O'Brien" ) );
		$result                     = new WPCF7_Validation();

		measured_events_validate_name( $result, array( new WPCF7_FormTag( 'your-name', 'text' ) ) );

		$this->assertSame( array(), $result->invalid );
	}

	public function test_other_fields_may_contain_links(): void {
		WPCF7_Submission::$instance = new WPCF7_Submission(
			array(
				'your-name'    => 'Ada Lovelace',
				'your-email'   => 'ada@example.com',
				'your-message' => 'See https://example.com for our event.',
			)
		);
		$result                     = new WPCF7_Validation();

		measured_events_validate_name(
			$result,
			array(
				new WPCF7_FormTag( 'your-name', 'text' ),
				new WPCF7_FormTag( 'your-email', 'email' ),
				new WPCF7_FormTag( 'your-message', 'textarea' ),
			)
		);

		$this->assertSame( array(), $result->invalid );
	}

	public function test_an_existing_error_is_kept(): void {
		WPCF7_Submission::$instance = new WPCF7_Submission( array( 'your-name' => 'example.com' ) );
		$result                     = new WPCF7_Validation();
		$tag                        = new WPCF7_FormTag( 'your-name', 'text' );
		$result->invalidate( $tag, 'Please fill out this field.' );

		measured_events_validate_name( $result, array( $tag ) );

		$this->assertSame( array( 'your-name' => 'Please fill out this field.' ), $result->invalid );
	}

	public function test_nothing_happens_without_a_submission(): void {
		$result = new WPCF7_Validation();

		$this->assertSame(
			$result,
			measured_events_validate_name( $result, array( new WPCF7_FormTag( 'your-name', 'text' ) ) )
		);
		$this->assertSame( array(), $result->invalid );
	}

	public function test_line_breaks_in_a_message_become_br_tags(): void {
		$tag = new WPCF7_MailTag( new WPCF7_FormTag( 'your-message', 'textarea' ) );

		$this->assertSame(
			"Hello,<br>\nwe would like a bar.",
			measured_events_mail_line_breaks( "Hello,\nwe would like a bar.\n", null, true, $tag )
		);
	}

	public function test_other_fields_and_plain_text_emails_are_left_alone(): void {
		$text     = new WPCF7_MailTag( new WPCF7_FormTag( 'your-name', 'text' ) );
		$textarea = new WPCF7_MailTag( new WPCF7_FormTag( 'your-message', 'textarea' ) );

		$this->assertSame( "A\nB", measured_events_mail_line_breaks( "A\nB", null, true, $text ) );
		$this->assertSame( "A\nB", measured_events_mail_line_breaks( "A\nB", null, false, $textarea ) );
		$this->assertNull( measured_events_mail_line_breaks( null, null, true, $textarea ) );
		$this->assertSame( "A\nB", measured_events_mail_line_breaks( "A\nB", null, true, null ) );
	}
}
