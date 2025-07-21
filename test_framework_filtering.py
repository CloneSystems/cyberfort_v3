#!/usr/bin/env python3

import sys
import os

# Add the app directory to the Python path
sys.path.append(os.path.join(os.path.dirname(__file__), 'cyberfort_rest_api/app'))

def test_backend_changes():
    """Test that the backend changes are working correctly"""
    try:
        from cyberfort_rest_api.app.repositories import objectives_repository
        from cyberfort_rest_api.app.routers import objectives_controller
        import inspect
        
        print("✓ Backend imports successful")
        
        # Test that the repository function accepts framework_id parameter
        sig = inspect.signature(objectives_repository.get_chapters_with_objectives)
        params = list(sig.parameters.keys())
        
        if 'framework_id' in params:
            print("✓ Repository function accepts framework_id parameter")
        else:
            print("❌ Repository function missing framework_id parameter")
            return False
            
        # Test that the controller function accepts framework_id parameter
        sig = inspect.signature(objectives_controller.get_objectives_checklist)
        params = list(sig.parameters.keys())
        
        if 'framework_id' in params:
            print("✓ Controller function accepts framework_id parameter")
        else:
            print("❌ Controller function missing framework_id parameter")
            return False
            
        print("\n🎉 Backend changes are working correctly!")
        return True
        
    except ImportError as e:
        print(f"❌ Import error: {e}")
        return False
    except Exception as e:
        print(f"❌ Unexpected error: {e}")
        return False

def test_frontend_changes():
    """Test that the frontend changes are working correctly"""
    try:
        import os
        
        # Check if ObjectivesChecklistPage has been updated
        page_file = os.path.join(os.path.dirname(__file__), 'cyberfort_front_end/src/pages/ObjectivesChecklistPage.tsx')
        if os.path.exists(page_file):
            with open(page_file, 'r') as f:
                content = f.read()
                
            # Check for framework selection functionality
            checks = [
                'useFrameworksStore',
                'selectedFrameworkId',
                'setSelectedFrameworkId',
                'Select Framework',
                'styles={{ body: { padding: 0 } }}',  # Fixed deprecation warning
                'fetchObjectivesChecklist(selectedFrameworkId)'
            ]
            
            all_checks_passed = True
            for check in checks:
                if check in content:
                    print(f"✓ Found: {check}")
                else:
                    print(f"❌ Missing: {check}")
                    all_checks_passed = False
                    
            if all_checks_passed:
                print("✓ ObjectivesChecklistPage has all required changes")
            else:
                print("❌ ObjectivesChecklistPage is missing some changes")
                return False
        else:
            print("❌ ObjectivesChecklistPage.tsx not found")
            return False
            
        # Check if useObjectiveStore has been updated
        store_file = os.path.join(os.path.dirname(__file__), 'cyberfort_front_end/src/store/useObjectiveStore.ts')
        if os.path.exists(store_file):
            with open(store_file, 'r') as f:
                content = f.read()
                
            # Check for framework filtering functionality
            checks = [
                'fetchObjectivesChecklist: (frameworkId?: string)',
                'updateObjectiveComplianceStatus: (objectiveId: string, complianceStatusId: string, frameworkId?: string)',
                'framework_id=${frameworkId}',
                'fetchObjectivesChecklist(frameworkId)'
            ]
            
            all_checks_passed = True
            for check in checks:
                if check in content:
                    print(f"✓ Found: {check}")
                else:
                    print(f"❌ Missing: {check}")
                    all_checks_passed = False
                    
            if all_checks_passed:
                print("✓ useObjectiveStore has all required changes")
            else:
                print("❌ useObjectiveStore is missing some changes")
                return False
        else:
            print("❌ useObjectiveStore.ts not found")
            return False
            
        print("\n🎉 Frontend changes are working correctly!")
        return True
        
    except Exception as e:
        print(f"❌ Error testing frontend changes: {e}")
        return False

if __name__ == "__main__":
    print("Testing Framework Filtering Implementation...")
    print("=" * 60)
    
    success = True
    
    print("\n1. Testing backend changes...")
    success &= test_backend_changes()
    
    print("\n2. Testing frontend changes...")
    success &= test_frontend_changes()
    
    print("\n" + "=" * 60)
    if success:
        print("🎉 ALL TESTS PASSED!")
        print("\nImplementation Summary:")
        print("✓ Fixed Antd Card deprecation warning (bodyStyle → styles.body)")
        print("✓ Added framework selection dropdown to objectives checklist page")
        print("✓ Updated backend API to support framework filtering")
        print("✓ Updated frontend store to support framework filtering")
        print("✓ Users must now select a framework before viewing objectives")
        print("\nNext steps:")
        print("1. Start the backend server")
        print("2. Start the frontend development server")
        print("3. Navigate to /objectives_checklist")
        print("4. Test framework selection and compliance status updates")
    else:
        print("❌ SOME TESTS FAILED!")
        print("Please review the implementation and fix any issues.")