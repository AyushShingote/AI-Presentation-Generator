import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PromptForm from '../components/PromptForm';
import { generateDeck } from '../services/deckService';

function CreatePresentation() {
  const navigate = useNavigate();
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleGenerate = async (formValues) => {
    if (isGenerating) return;

    setIsGenerating(true);
    setErrorMessage('');

    try {
      const generatedDeck = await generateDeck(formValues);
      if (!generatedDeck?.id) {
        throw new Error(
          'Presentation was generated, but no presentation ID was returned by the server.'
        );
      }

      navigate(`/decks/${generatedDeck.id}/edit`, {
        state: { deck: generatedDeck },
      });
    } catch (error) {
      setErrorMessage(
        error.message || 'Unable to generate presentation. Please try again.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Create Presentation</h1>
        <p className="page-subtitle">
          Create stunning presentations with AI. Provide your topic and
          preferences to generate an editable slide deck.
        </p>
      </div>

      <PromptForm
        onSubmit={handleGenerate}
        isSubmitting={isGenerating}
        submitError={errorMessage}
      />
    </div>
  );
}

export default CreatePresentation;
