<?php
/**
 * Minimal stand-ins for WordPress and Contact Form 7 classes: just the parts
 * the theme's functions use, so they can be tested without either.
 *
 * @package MeasuredEvents\Tests
 */

// phpcs:disable Generic.Files.OneObjectStructurePerFile, Squiz.Classes.ClassFileName

/** A block instance: its name and registered type (block.json). */
class WP_Block {
	/** @var object */
	public $block_type;

	/** @var string */
	public $name = '';
}

/** A form tag, e.g. [text* your-name]. */
class WPCF7_FormTag {
	public function __construct(
		public string $name = '',
		public string $basetype = ''
	) {}
}

/** A mail-tag, e.g. [your-message] in an email template. */
class WPCF7_MailTag {
	public function __construct( private ?WPCF7_FormTag $form_tag = null ) {}

	public function corresponding_form_tag(): ?WPCF7_FormTag {
		return $this->form_tag;
	}
}

/** The current submission: the posted data. */
class WPCF7_Submission {
	public static ?WPCF7_Submission $instance = null;

	/** @param array<string, string> $posted Posted data. */
	public function __construct( private array $posted = array() ) {}

	public static function get_instance(): ?WPCF7_Submission {
		return self::$instance;
	}

	public function get_posted_data( string $name ): ?string {
		return $this->posted[ $name ] ?? null;
	}
}

/** A validation result: which fields are invalid, and why. */
class WPCF7_Validation {
	/** @var array<string, string> Field name => reason. */
	public array $invalid = array();

	public function is_valid( string $name ): bool {
		return ! isset( $this->invalid[ $name ] );
	}

	public function invalidate( WPCF7_FormTag $tag, string $reason ): void {
		$this->invalid[ $tag->name ] = $reason;
	}
}
